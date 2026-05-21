import os
os.environ["PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION"] = "python"
os.environ["USE_TF"] = "0"
os.environ["USE_TORCH"] = "1"
import uvicorn
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    # Hugging Face Spaces sets PORT env variable, defaulting to 8000 for local runs
    port = int(os.getenv("PORT", 8000))
    env = os.getenv("ENV", "development")
    
    # Enable hot-reloading only in development
    reload = env == "development"
    
    print("=========================================================================")
    print(f"Starting AI Car Recommendation Agent (Env: {env})")
    print(f"Server Address: http://{host}:{port}")
    print("=========================================================================")
    
    uvicorn.run(
        "backend.app.main:app",
        host=host,
        port=port,
        reload=reload,
        workers=1 if reload else 4
    )
