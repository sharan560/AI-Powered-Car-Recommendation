from backend.app.embeddings.models import (
    BaseEmbeddingProvider,
    LocalMiniLMProvider,
    GeminiEmbeddingProvider,
    OllamaEmbeddingProvider
)
from backend.app.config import (
    GEMINI_API_KEY, 
    OLLAMA_API_URL, 
    OLLAMA_EMBEDDING_MODEL, 
    EMBEDDING_DEVICE
)

def get_embedding_provider(provider_name: str) -> BaseEmbeddingProvider:
    """
    Factory function to return an active embedding provider by name.
    Supported: 'local', 'gemini', 'ollama'.
    Defaults to 'local' (all-MiniLM-L6-v2) if unspecified.
    """
    name = provider_name.strip().lower()
    
    if name == "gemini":
        if not GEMINI_API_KEY:
            raise ValueError(
                "Cannot initialize Gemini Embeddings: GEMINI_API_KEY is missing. "
                "Please configure GEMINI_API_KEY in your .env file."
            )
        return GeminiEmbeddingProvider(api_key=GEMINI_API_KEY)
        
    elif name == "ollama":
        return OllamaEmbeddingProvider(
            api_url=OLLAMA_API_URL, 
            model_name=OLLAMA_EMBEDDING_MODEL
        )
        
    else:
        # 'local' or fallback option
        return LocalMiniLMProvider(device=EMBEDDING_DEVICE)
