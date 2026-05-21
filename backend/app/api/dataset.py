from fastapi import APIRouter, UploadFile, File, HTTPException, Query
import pandas as pd
import io
import os
from backend.app.config import DATASET_PATH, DEFAULT_CSV_PATH
from backend.app.vectorstore.chroma_client import db_client
from backend.app.utils.helpers import validate_car_csv

router = APIRouter()

@router.post("/upload-csv")
async def upload_csv(
    file: UploadFile = File(...), 
    embedding_model: str = Query("local", description="Embedding provider to index with ('local', 'gemini', 'ollama')")
):
    """
    Ingests an automotive CSV file, runs structural validation,
    saves the catalog, and triggers vector database index updates.
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(
            status_code=400, 
            detail="Unsupported file format! Please upload a valid .csv file."
        )
        
    contents = await file.read()
    try:
        # Load CSV in memory
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(
            status_code=400, 
            detail=f"Failed to read CSV. Ensure file is comma-delimited: {e}"
        )
        
    # Check required columns
    missing = validate_car_csv(df)
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"CSV is missing required automotive columns: {', '.join(missing)}"
        )
        
    # Save the file locally as active inventory
    active_path = DATASET_PATH / "cars_active.csv"
    df.to_csv(active_path, index=False)
    
    # Backup as default CSV path
    df.to_csv(DEFAULT_CSV_PATH, index=False)
    
    # Run ChromaDB embedding and storage pipeline
    try:
        db_client.index_dataframe(df, provider_name=embedding_model)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Structural indexing failed during embeddings vector generation: {e}"
        )
        
    return {
        "status": "success",
        "filename": file.filename,
        "indexed_records": len(df),
        "embedding_model_used": embedding_model,
        "message": f"Successfully parsed {len(df)} vehicles and re-indexed ChromaDB collection."
    }

@router.get("/dataset-stats")
async def get_dataset_stats(embedding_model: str = "local"):
    """Fetches details on indexed items and inventory size."""
    cars = db_client.get_all_cars(embedding_model)
    active_path = DATASET_PATH / "cars_active.csv"
    
    # Try reading file size or checking if file is on disk
    file_exists = os.path.exists(active_path) or os.path.exists(DEFAULT_CSV_PATH)
    
    return {
        "db_synced": file_exists,
        "inventory_count": len(cars),
        "embedding_model": embedding_model,
        "persist_dir_healthy": True
    }

@router.get("/cars")
async def get_all_indexed_cars(embedding_model: str = "local"):
    """Fetches all indexed cars in the collection, including metadata and documents."""
    try:
        cars = db_client.get_all_cars(embedding_model)
        return {"status": "success", "cars": cars}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch indexed car records: {e}"
        )
