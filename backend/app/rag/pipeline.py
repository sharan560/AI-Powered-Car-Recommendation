from typing import Dict, Any, List
from backend.app.vectorstore.chroma_client import db_client
from backend.app.rag.fallback import get_merged_fallback_context
from backend.app.llms.factory import get_llm_provider
from backend.app.utils.memory import memory_store
from backend.app.config import RAG_CONFIDENCE_THRESHOLD, TOP_K_RETRIEVAL

def run_hybrid_rag_pipeline(
    query: str,
    session_id: str,
    embedding_name: str,
    llm_name: str
) -> Dict[str, Any]:
    """
    Executes the Hybrid RAG pipeline.
    Runs semantic database queries, monitors confidence, triggers web fallbacks,
    assembles conversational history prompts, and issues grounded answers.
    """
    print(f"[RAG] Executing Pipeline for query: '{query}'")
    print(f"[RAG] Config: Embedding={embedding_name}, LLM={llm_name}, Session={session_id}")
    
    # 1. Semantic Database Retrieval
    retrieved_docs = db_client.semantic_search(
        query=query, 
        provider_name=embedding_name, 
        top_k=TOP_K_RETRIEVAL
    )
    
    # 2. Calculate average retrieval confidence
    avg_confidence = 0.0
    if retrieved_docs:
        avg_confidence = sum(d["confidence"] for d in retrieved_docs) / len(retrieved_docs)
    
    print(f"[RAG] Initial Database Retrieval: Found {len(retrieved_docs)} candidates. Avg Confidence: {avg_confidence:.2f}")
    
    fallback_activated = False
    context_blocks = []
    citations = []
    
    # 3. Check Confidence Threshold
    if len(retrieved_docs) == 0 or avg_confidence < RAG_CONFIDENCE_THRESHOLD:
        # TRIGGER ADVANCED FALLBACKS!
        fallback_activated = True
        print(f"[RAG] ⚠️ Confidence is low (Threshold: {RAG_CONFIDENCE_THRESHOLD}). Triggering Fallback Engine...")
        
        fallback_data = get_merged_fallback_context(query)
        if fallback_data["context"]:
            context_blocks.append(fallback_data["context"])
            citations.extend(fallback_data["sources"])
            
        # Append database files as secondary context even if they were low confidence
        if retrieved_docs:
            secondary_blocks = []
            for d in retrieved_docs:
                secondary_blocks.append(f"[Secondary Reference: Local Database] {d['document']}")
                citations.append({"source": f"Local Database - {d['metadata'].get('car_name')}", "url": "Local DB"})
            context_blocks.append("\n\n".join(secondary_blocks))
    else:
        # HIGH CONFIDENCE - Use Database Context directly
        print(f"[RAG] High-Confidence match! Relying on Local Database.")
        db_blocks = []
        for d in retrieved_docs:
            db_blocks.append(f"[Source: Local Database] {d['document']}")
            citations.append({
                "source": f"Local Database - {d['metadata'].get('car_name')}", 
                "url": "Local DB"
            })
        context_blocks.append("\n\n".join(db_blocks))
        
    unified_context = "\n\n".join(context_blocks)
    
    # 4. Compile sliding chat history
    chat_history_str = memory_store.get_formatted_history(session_id)
    
    # 5. Formulate Augmentation Prompt
    system_instruction = (
        "You are an elite AI automotive intelligence agent. Your job is to help users find, "
        "compare, and learn about cars with absolute technical accuracy. "
        "Always structure your answers nicely with clear headings, bullet points, or comparison lists.\n\n"
        "Rules:\n"
        "1. GROUND YOUR ANSWERS: Answer the user's question using ONLY the provided context blocks. "
        "If you mention facts or specifications, cite the source in brackets e.g. [Source: Local Database] "
        "or [Source: Web Search].\n"
        "2. ACCURACY: Do not hallucinate or guess specs. If the price or performance is not in the context, "
        "state that it is unavailable.\n"
        "3. DIALOGUE: Be conversational, polite, and helpful."
    )
    
    prompt = (
        f"### Conversational Context (Prior turns):\n{chat_history_str}\n\n"
        f"### Context Blocks (Database + Web Fallback Research Data):\n"
        f"{unified_context if unified_context else 'No context blocks retrieved. Use general automotive guidelines.'}\n\n"
        f"### Current User Query:\n{query}\n\n"
        f"Answer the user query based strictly on the Context Blocks and chat history. If fallback web context was triggered, explain that real-time lookup was utilized to compile the answer. Cite your sources accurately in the response."
    )
    
    # 6. Generate Response using requested LLM
    try:
        llm = get_llm_provider(llm_name)
        answer = llm.generate(prompt, system_instruction=system_instruction)
    except Exception as e:
        print(f"[RAG] LLM Execution failed: {e}")
        answer = (
            f"I encountered a connection error while trying to process your request using LLM '{llm_name}'.\n\n"
            f"Here is what I retrieved from my semantic indexes:\n"
            f"{unified_context[:1000]}..."
        )
        
    # Deduplicate sources based on source name + url
    unique_citations = []
    seen = set()
    for c in citations:
        key = (c["source"], c["url"])
        if key not in seen:
            seen.add(key)
            unique_citations.append(c)
            
    # 7. Record turn in memory store
    memory_store.add_message(session_id, "user", query)
    memory_store.add_message(session_id, "assistant", answer)
    
    return {
        "answer": answer,
        "sources": unique_citations,
        "fallback_activated": fallback_activated,
        "confidence_score": round(avg_confidence, 2)
    }
