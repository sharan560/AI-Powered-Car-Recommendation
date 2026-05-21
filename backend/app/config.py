import os
from pathlib import Path
from dotenv import load_dotenv

# Explicitly load .env file
load_dotenv()

# Base directories
BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Application environment
ENV = os.getenv("ENV", "development")
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", 8000))

# Gemini configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Ollama configuration
OLLAMA_API_URL = os.getenv("OLLAMA_API_URL", "http://localhost:11434")
OLLAMA_LLM_MODEL = os.getenv("OLLAMA_LLM_MODEL", "llama3")
OLLAMA_EMBEDDING_MODEL = os.getenv("OLLAMA_EMBEDDING_MODEL", "nomic-embed-text")

# HuggingFace Offline configuration
HF_LOCAL_MODEL = os.getenv("HF_LOCAL_MODEL", "Qwen/Qwen2.5-1.5B-Instruct")
EMBEDDING_DEVICE = os.getenv("EMBEDDING_DEVICE", "cpu")

# Storage configurations
PERSIST_DIRECTORY = os.getenv("PERSIST_DIRECTORY", "backend/chroma_db")
DATASET_DIRECTORY = os.getenv("DATASET_DIRECTORY", "backend/dataset")
DEFAULT_DATASET_NAME = os.getenv("DEFAULT_DATASET_NAME", "cars_default.csv")

# Resolve absolute paths
CHROMA_PERSIST_PATH = str(BASE_DIR / PERSIST_DIRECTORY)
DATASET_PATH = BASE_DIR / DATASET_DIRECTORY
DEFAULT_CSV_PATH = DATASET_PATH / DEFAULT_DATASET_NAME

# Ensure paths exist
os.makedirs(CHROMA_PERSIST_PATH, exist_ok=True)
os.makedirs(str(DATASET_PATH), exist_ok=True)

# Application global constants
RAG_CONFIDENCE_THRESHOLD = 0.65  # Confidence boundary (1 - L2 distance)
MAX_HISTORY_TURNS = 5            # Sliding window memory depth
TOP_K_RETRIEVAL = 4             # Chroma semantic match size
