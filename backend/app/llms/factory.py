from backend.app.llms.models import BaseLLM, GeminiLLM, OllamaLLM, LocalHFLLM
from backend.app.config import (
    GEMINI_API_KEY, 
    OLLAMA_API_URL, 
    OLLAMA_LLM_MODEL, 
    HF_LOCAL_MODEL, 
    EMBEDDING_DEVICE
)

def get_llm_provider(provider_name: str) -> BaseLLM:
    """
    Factory function to return an active LLM instance.
    Supported: 'gemini', 'ollama', 'local' (HuggingFace CPU).
    If a provider is requested but key elements are missing (e.g. Gemini key),
    it will raise an error indicating setup instructions.
    """
    name = provider_name.strip().lower()
    
    if name == "gemini":
        if not GEMINI_API_KEY:
            raise ValueError(
                "Cannot initialize Gemini LLM: GEMINI_API_KEY is missing. "
                "Please configure GEMINI_API_KEY in your .env file."
            )
        return GeminiLLM(api_key=GEMINI_API_KEY)
        
    elif name == "ollama":
        return OllamaLLM(
            api_url=OLLAMA_API_URL, 
            model_name=OLLAMA_LLM_MODEL
        )
        
    elif name in ("local", "huggingface", "hf"):
        return LocalHFLLM(
            model_name=HF_LOCAL_MODEL, 
            device=EMBEDDING_DEVICE
        )
        
    else:
        # Intelligent fallback: If Gemini key exists, default to Gemini.
        # Otherwise, default to local HuggingFace CPU execution.
        if GEMINI_API_KEY:
            return GeminiLLM(api_key=GEMINI_API_KEY)
        else:
            return LocalHFLLM(
                model_name=HF_LOCAL_MODEL, 
                device=EMBEDDING_DEVICE
            )
