from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from backend.app.rag.pipeline import run_hybrid_rag_pipeline
from backend.app.utils.memory import memory_store

router = APIRouter()

class ChatRequest(BaseModel):
    query: str = Field(..., description="Conversational query/message")
    session_id: str = Field("default", description="User session identifier")
    embedding_model: str = Field("local", description="Embedding model to retrieve vectors: 'local', 'gemini', 'ollama'")
    llm_model: str = Field("gemini", description="LLM provider: 'gemini', 'ollama', 'local'")

class ClearRequest(BaseModel):
    session_id: str = Field("default", description="Session identifier to reset")

@router.post("/chat")
async def chat_interaction(request: ChatRequest):
    """
    Processes chat requests using our Hybrid Multi-Source RAG pipeline,
    updating the corresponding session's sliding chat history.
    """
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")
        
    try:
        rag_response = run_hybrid_rag_pipeline(
            query=request.query,
            session_id=request.session_id,
            embedding_name=request.embedding_model,
            llm_name=request.llm_model
        )
        return rag_response
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Conversational hybrid RAG interaction failed: {e}"
        )

@router.post("/chat/clear")
async def clear_chat_history(request: ClearRequest):
    """Resets memory for the specified session ID."""
    try:
        memory_store.clear(request.session_id)
        return {
            "status": "success",
            "session_id": request.session_id,
            "message": f"Successfully cleared chat history for session '{request.session_id}'"
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to clear chat memory buffer: {e}"
        )
