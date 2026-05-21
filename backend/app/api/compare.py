from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Dict, Any
from backend.app.services.comparison import compare_two_cars

router = APIRouter()

class CompareRequest(BaseModel):
    car_a: str = Field(..., description="Query name of vehicle A")
    car_b: str = Field(..., description="Query name of vehicle B")
    embedding_model: str = Field("local", description="Embedding provider: 'local', 'gemini', 'ollama'")
    llm_model: str = Field("gemini", description="LLM model: 'gemini', 'ollama', 'local'")

@router.post("/compare")
async def compare_cars(request: CompareRequest):
    """
    Executes a side-by-side spec comparison and returns dynamic scores
    accompanied by styled LLM pros and cons matrices.
    """
    if not request.car_a.strip() or not request.car_b.strip():
        raise HTTPException(
            status_code=400, 
            detail="Both Car A and Car B queries must be specified."
        )
        
    try:
        comparison_results = compare_two_cars(
            car_a_query=request.car_a,
            car_b_query=request.car_b,
            embedding_name=request.embedding_model,
            llm_name=request.llm_model
        )
        return comparison_results
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Automotive comparative analyzer encountered an error: {e}"
        )
