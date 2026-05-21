from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from backend.app.vectorstore.chroma_client import db_client
from backend.app.config import TOP_K_RETRIEVAL

router = APIRouter()

class SearchRequest(BaseModel):
    query: str = Field(..., description="Semantic automotive search query")
    embedding_model: str = Field("local", description="Embedding provider: 'local', 'gemini', 'ollama'")
    top_k: int = Field(TOP_K_RETRIEVAL, ge=1, le=10, description="Number of results to retrieve")

class SearchResult(BaseModel):
    id: str
    document: str
    metadata: Dict[str, Any]
    confidence: float
    distance: float

class SearchResponse(BaseModel):
    query: str
    embedding_model: str
    results_count: int
    results: List[SearchResult]

@router.post("/semantic-search", response_model=SearchResponse)
async def semantic_search(request: SearchRequest):
    """
    Executes a semantic vector query on ChromaDB and returns
    closest automotive matches with scaled confidence indexes.
    """
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Search query cannot be empty.")
        
    try:
        matches = db_client.semantic_search(
            query=request.query,
            provider_name=request.embedding_model,
            top_k=request.top_k
        )
        
        results = []
        for m in matches:
            results.append(SearchResult(
                id=m["id"],
                document=m["document"],
                metadata=m["metadata"],
                confidence=m["confidence"],
                distance=m["distance"]
            ))
            
        return SearchResponse(
            query=request.query,
            embedding_model=request.embedding_model,
            results_count=len(results),
            results=results
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Semantic search query execution encountered an error: {e}"
        )
