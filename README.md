# 🏎️ AI Car Recommendation Agent
### Hybrid Multi-LLM RAG-Powered Automotive Intelligence System

An advanced, production-grade automotive search, scoring, and semantic recommendation engine. Features a high-fidelity glassmorphic dashboard interface built on React, a FastAPI API engine, vector search similarity scoring with ChromaDB, and intelligent web crawler fallbacks.

---

## 📸 Dashboard Preview & Features

- **💬 Conversational RAG Chat**: Ask freeform questions like *"Fastest electric sports car under 80 Lakhs"* or *"Best hybrid family SUV"*.
- **📊 Interactive Analytics**: Zero-dependency, responsive SVG charts displaying real-time vehicle horsepower distributions, pricing scatters, and fuel ratios.
- **⚖️ Side-by-Side Comparison**: Input two models to generate dynamic spec matrices, pros/cons bullet points, and AI verdicts.
- **📁 Vector Ingestion Wizard**: Import custom automotive CSV catalogs, validate schema headers, and dynamically re-index ChromaDB collections.
- **🛡️ Hallucination Guard**: Triggers manufacturer spec crawls and DuckDuckGo search checks when local vector search confidence falls below **65%**.

---

## 📐 System Architecture

```mermaid
graph TD
    User([User Prompt]) --> ChatRoute[FastAPI Chat Endpoint]
    ChatRoute --> Pipeline[Hybrid RAG Orchestrator]
    Pipeline --> Search[ChromaDB Cosine Vector Search]
    Search --> ConfidenceCheck{Confidence >= 65%?}
    
    ConfidenceCheck -- Yes --> LLM[Augmented LLM Prompt]
    ConfidenceCheck -- No --> WebSearch[DuckDuckGo Crawler & manufacturer specifications fallback]
    WebSearch --> LLM
    
    LLM --> Response[Response with citations and RAG indicator]
```

---

## 🛠️ Technology Stack

* **Frontend**: React, Tailwind CSS, Framer Motion, Axios, Vite
* **Backend**: FastAPI, LangChain, SentenceTransformers, Uvicorn, BeautifulSoup4
* **Vector Database**: ChromaDB (with isolated local, gemini, and ollama collection spaces)
* **AI Models**: Google Gemini (1.5 Flash), Ollama (Local llama3 / mistral), and offline local CPU fallback (Qwen-1.5B)

---

## 🚀 Quickstart Guide

### 1. Setup Environment
Clone the repository, create a virtual environment, and configure variables:
```bash
# Clone the repository
git clone https://github.com/sharan560/AI-Powered-Car-Recommendation.git
cd AI-Powered-Car-Recommendation

# Create Python Virtual Env
python -m venv venv
venv\Scripts\activate # On Windows
source venv/bin/activate # On Unix/macOS

# Install dependencies
python -m pip install -r requirements.txt
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory (refer to `.env.example`):
```ini
HOST=0.0.0.0
PORT=8000
ENV=development

# Google Gemini API Settings (Get key from: https://aistudio.google.com/)
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run the Backend & Auto-Seeder
Run the startup script. It will automatically detect [cars_default.csv](backend/dataset/cars_default.csv) and seed ChromaDB collections:
```bash
python run.py
```
*API Swagger Documentation will be accessible at: [http://localhost:8000/docs](http://localhost:8000/docs)*

### 4. Run the Frontend (Development Mode)
```bash
cd frontend
npm install
npm run dev
```
*Vite dev server runs at: [http://localhost:5173](http://localhost:5173)*

---

## 🐳 Docker Deployment
To run containerized (perfect for Hugging Face Spaces CPU deployment):
```bash
# Build Docker image
docker build -t ai-car-recommender .

# Run Docker container
docker run -p 8000:8000 --env-file .env ai-car-recommender
```

---

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.
