from abc import ABC, abstractmethod
import os

class BaseLLM(ABC):
    """Abstract interface that all LLM backends must implement."""
    
    @abstractmethod
    def generate(self, prompt: str, system_instruction: str = None) -> str:
        """Sends a prompt to the LLM and returns the generated text response."""
        pass

class GeminiLLM(BaseLLM):
    """Google Gemini LLM wrapper using google-generativeai."""
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        # Using the fast and smart gemini-1.5-flash
        self.model_name = "gemini-1.5-flash"

    def generate(self, prompt: str, system_instruction: str = None) -> str:
        import google.generativeai as genai
        try:
            model = genai.GenerativeModel(
                model_name=self.model_name,
                system_instruction=system_instruction
            )
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            raise RuntimeError(f"Gemini LLM Generation error: {e}")

class OllamaLLM(BaseLLM):
    """Local Ollama LLM wrapper making HTTP calls to Ollama daemon."""
    
    def __init__(self, api_url: str, model_name: str):
        self.api_url = api_url.rstrip("/")
        self.model_name = model_name

    def generate(self, prompt: str, system_instruction: str = None) -> str:
        import httpx
        url = f"{self.api_url}/api/generate"
        
        # Inject system instructions directly into the prompt if specified
        full_prompt = prompt
        if system_instruction:
            full_prompt = f"### System Instructions:\n{system_instruction}\n\n### User Prompt:\n{prompt}"
            
        payload = {
            "model": self.model_name,
            "prompt": full_prompt,
            "stream": False,
            "options": {
                "temperature": 0.7
            }
        }
        
        try:
            response = httpx.post(url, json=payload, timeout=60.0)
            if response.status_code == 200:
                return response.json()["response"]
            raise RuntimeError(f"Ollama API returned HTTP {response.status_code}: {response.text}")
        except Exception as e:
            raise RuntimeError(f"Failed to query local Ollama LLM at {url}: {e}")

class LocalHFLLM(BaseLLM):
    """Local HuggingFace model loader running on CPU via transformers pipeline."""
    
    def __init__(self, model_name: str, device: str = "cpu"):
        self.model_name = model_name
        self.device = device
        self._pipeline = None

    @property
    def pipeline(self):
        """Lazy-loaded transformers pipeline."""
        if self._pipeline is None:
            from transformers import pipeline
            import torch
            print(f"🚀 Loading Local Transformers LLM [{self.model_name}] on CPU...")
            # Load in FP32 or BF16 for direct CPU execution, ensuring low memory foot-print
            self._pipeline = pipeline(
                "text-generation",
                model=self.model_name,
                device_map="auto" if torch.cuda.is_available() else None,
                torch_dtype=torch.float32,
                max_new_tokens=512
            )
            print("✅ Transformers LLM loaded successfully.")
        return self._pipeline

    def generate(self, prompt: str, system_instruction: str = None) -> str:
        pipe = self.pipeline
        messages = []
        
        if system_instruction:
            messages.append({"role": "system", "content": system_instruction})
        messages.append({"role": "user", "content": prompt})
        
        # Apply the models standard chat template (extremely robust)
        try:
            formatted = pipe.tokenizer.apply_chat_template(
                messages, 
                tokenize=False, 
                add_generation_prompt=True
            )
        except Exception:
            # Fallback simple prompt format if model tokenizer doesn't support chat template
            formatted = f"{system_instruction}\n\nUser: {prompt}\nAssistant:" if system_instruction else f"User: {prompt}\nAssistant:"

        outputs = pipe(
            formatted, 
            do_sample=True, 
            temperature=0.7, 
            top_p=0.9
        )
        
        generated_text = outputs[0]["generated_text"]
        
        # Parse assistant text out of tokenizer prompt
        assistant_tags = ["<|im_start|>assistant\n", "Assistant:", "assistant\n"]
        for tag in assistant_tags:
            if tag in generated_text:
                return generated_text.split(tag)[-1].split("<|im_end|>")[0].strip()
                
        # Simple slice fallback
        return generated_text[len(formatted):].strip()
