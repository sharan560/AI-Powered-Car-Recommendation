// =========================================================================
// AI Car Recommendation Agent - Frontend Constants
// =========================================================================

// Since we serve the compiled static build from FastAPI and proxy requests during dev,
// empty string works perfectly for both local and production Hugging Face Spaces!
export const API_BASE_URL = "";

// Dynamic Embedding Models available for selection
export const EMBEDDING_MODELS = [
  { id: "local", name: "Local CPU (all-MiniLM-L6-v2)", desc: "Fast, offline, zero-key CPU vectorization" },
  { id: "gemini", name: "Google Gemini Embeddings", desc: "Requires GEMINI_API_KEY in backend .env" },
  { id: "ollama", name: "Ollama Embeddings", desc: "Requires running local Ollama instance" }
];

// Dynamic LLM models available for selection
export const LLM_MODELS = [
  { id: "gemini", name: "Google Gemini (1.5 Flash)", desc: "Fastest, smartest, cloud-based auto intelligence" },
  { id: "ollama", name: "Ollama Local (llama3 / mistral)", desc: "Uses local Ollama daemon for offline reasoning" },
  { id: "local", name: "HuggingFace CPU Offline", desc: "Runs light Qwen-1.5B model directly in python memory" }
];

// Structural Fuel Categories
export const FUEL_TYPES = [
  { id: "Any", name: "Any Fuel Type" },
  { id: "Petrol", name: "Petrol (Gasoline)" },
  { id: "Diesel", name: "Diesel" },
  { id: "Hybrid", name: "Hybrid / Mild Hybrid" },
  { id: "Electric", name: "Electric EV" }
];

// Metric Sorting Priorities
export const RANK_PRIORITIES = [
  { id: "performance", name: "Performance Speed", desc: "Sort by calculated Horsepower & Speed rating" },
  { id: "comfort", name: "Comfort Quality", desc: "Sort by seat ride rating" },
  { id: "luxury", name: "Luxury Prestige", desc: "Sort by premium design and materials" },
  { id: "mileage", name: "Mileage Economy", desc: "Sort by fuel-efficiency or EV range" },
  { id: "family", name: "Family Friendly", desc: "Sort by combined comfort, space & range" },
  { id: "budget", name: "Budget Value", desc: "Sort by lowest pricing with highest specifications" }
];
