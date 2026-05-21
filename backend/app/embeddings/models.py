from abc import ABC, abstractmethod
from typing import List
import os

class BaseEmbeddingProvider(ABC):
    """Abstract interface that all embedding providers must implement."""
    
    @abstractmethod
    def embed_query(self, text: str) -> List[float]:
        """Convert a single user query into a vector embedding."""
        pass

    @abstractmethod
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        """Convert a batch of documents into list of vector embeddings."""
        pass

class LocalMiniLMProvider(BaseEmbeddingProvider):
    """Local offline SentenceTransformers all-MiniLM-L6-v2 provider. Running completely on CPU."""
    
    def __init__(self, device: str = "cpu"):
        self.device = device
        self._model = None

    @property
    def model(self):
        """Lazy loader to prevent memory bloating at server startup."""
        if self._model is None:
            from sentence_transformers import SentenceTransformer
            print("[Embedding] Loading Local SentenceTransformer [all-MiniLM-L6-v2]...")
            self._model = SentenceTransformer("all-MiniLM-L6-v2", device=self.device)
            print("[Embedding] SentenceTransformer loaded successfully.")
        return self._model

    def embed_query(self, text: str) -> List[float]:
        return self.model.encode(text).tolist()

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return self.model.encode(texts).tolist()

class GeminiEmbeddingProvider(BaseEmbeddingProvider):
    """Google Gemini embedding provider using official google-generativeai API."""
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        import google.generativeai as genai
        genai.configure(api_key=api_key)

    def embed_query(self, text: str) -> List[float]:
        import google.generativeai as genai
        try:
            result = genai.embed_content(
                model="models/embedding-001",
                content=text,
                task_type="retrieval_query"
            )
            return result["embedding"]
        except Exception as e:
            raise RuntimeError(f"Gemini API Embedding error: {e}")

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        import google.generativeai as genai
        try:
            result = genai.embed_content(
                model="models/embedding-001",
                content=texts,
                task_type="retrieval_document"
            )
            return result["embedding"]
        except Exception as e:
            raise RuntimeError(f"Gemini API Batch Embedding error: {e}")

class OllamaEmbeddingProvider(BaseEmbeddingProvider):
    """Local Ollama embedding provider talking directly to Ollama API."""
    
    def __init__(self, api_url: str, model_name: str):
        self.api_url = api_url.rstrip("/")
        self.model_name = model_name

    def embed_query(self, text: str) -> List[float]:
        import httpx
        url = f"{self.api_url}/api/embeddings"
        payload = {
            "model": self.model_name,
            "prompt": text
        }
        try:
            response = httpx.post(url, json=payload, timeout=12.0)
            if response.status_code == 200:
                return response.json()["embedding"]
            raise RuntimeError(f"Ollama responded with status: {response.status_code}")
        except Exception as e:
            raise RuntimeError(f"Failed to query local Ollama Embeddings API at {url}: {e}")

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        # In case Ollama's API doesn't support batch, embed individually
        return [self.embed_query(t) for t in texts]
