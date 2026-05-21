import os
os.environ["PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION"] = "python"
os.environ["USE_TF"] = "0"
os.environ["USE_TORCH"] = "1"
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from backend.app.config import ENV, DEFAULT_CSV_PATH, OLLAMA_API_URL, GEMINI_API_KEY
from backend.app.api import dataset, search, recommend, compare, chat
from backend.app.vectorstore.chroma_client import db_client
import pandas as pd
import httpx

app = FastAPI(
    title="AI Car Recommendation Agent API",
    description="Hybrid Multi-LLM RAG-Powered Automotive Intelligence System",
    version="1.0.0"
)

# Configure CORS for local development and HF Spaces embedding proxies
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register controllers scoped under the /api prefix
app.include_router(dataset.router, prefix="/api", tags=["dataset"])
app.include_router(search.router, prefix="/api", tags=["search"])
app.include_router(recommend.router, prefix="/api", tags=["recommend"])
app.include_router(compare.router, prefix="/api", tags=["compare"])
app.include_router(chat.router, prefix="/api", tags=["chat"])

@app.get("/api/health")
async def health_check():
    """Returns dynamic system diagnostics of dependencies and APIs."""
    ollama_status = "offline"
    try:
        async with httpx.AsyncClient() as client:
            res = await client.get(f"{OLLAMA_API_URL}/api/tags", timeout=1.0)
            if res.status_code == 200:
                ollama_status = "online"
    except Exception:
        pass
        
    return {
        "status": "healthy",
        "environment": ENV,
        "database_file_active": os.path.exists(DEFAULT_CSV_PATH),
        "gemini_api_configured": bool(GEMINI_API_KEY),
        "ollama_status": ollama_status
    }

@app.on_event("startup")
async def startup_seeder():
    """Auto-seeding system: Populates ChromaDB on startup if vector database is empty."""
    if os.path.exists(DEFAULT_CSV_PATH):
        print("[Seeder] Found default automotive dataset. Checking database sync...")
        try:
            cars = db_client.get_all_cars("local")
            if not cars:
                print("[Seeder] Collection 'cars_local' is empty. Ingesting default database inventory...")
                df = pd.read_csv(DEFAULT_CSV_PATH)
                db_client.index_dataframe(df, provider_name="local")
                print("[Seeder] Seeding completed successfully.")
            else:
                print(f"[Seeder] Database already synchronized with {len(cars)} active records. Skipping seed.")
        except Exception as e:
            print(f"[Seeder] [Warning] Startup auto-indexing failed: {e}")
    else:
        print("[Seeder] No default dataset file found. Startup seeding bypassed.")

# Production Static Asset Serving
# Static files compiled by Vite from frontend/dist will be placed in backend/app/static
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    print(f"[Static] Serving compiled frontend bundle from: {static_dir}")
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")
    
    # Catch-all exception handler to support React HTML5 history routing
    @app.exception_handler(404)
    async def catch_all_404_handler(request, exc):
        return FileResponse(os.path.join(static_dir, "index.html"))
else:
    print("[Static] Static folder not compiled yet. Bypassing production static server mounting.")
    @app.get("/")
    async def root():
        return {
            "message": "AI Car Recommendation Agent API is active.",
            "frontend_status": "Development mode (run frontend server independently)",
            "api_documentation": "/docs"
        }
