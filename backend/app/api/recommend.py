from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from backend.app.services.recommendation import get_structured_recommendations

router = APIRouter()

class RecommendRequest(BaseModel):
    query: str = Field(..., description="Conversational recommendation query")
    max_price: Optional[float] = Field(None, description="Maximum price in Lakhs")
    fuel_preference: Optional[str] = Field("Any", description="Preferred fuel type")
    brand_preference: Optional[str] = Field("Any", description="Preferred brand/manufacturer")
    primary_priority: Optional[str] = Field("performance", description="Metric to rank cars: 'performance', 'comfort', 'luxury', 'mileage', 'family', 'budget'")
    embedding_model: str = Field("local", description="Embedding provider: 'local', 'gemini', 'ollama'")
    llm_model: str = Field("gemini", description="LLM model: 'gemini', 'ollama', 'local'")

@router.post("/recommend")
async def recommend_cars(request: RecommendRequest):
    """
    Ranks inventory candidates programmatically by specification preferences,
    and returns styled recommendations scoped by budget constraints.
    """
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Recommendation query cannot be empty.")
        
    try:
        recommendations = get_structured_recommendations(
            embedding_name=request.embedding_model,
            llm_name=request.llm_model,
            query_text=request.query,
            max_price=request.max_price,
            fuel_preference=request.fuel_preference,
            brand_preference=request.brand_preference,
            primary_priority=request.primary_priority
        )
        return recommendations
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Automotive recommendation compiler failed: {e}"
        )
