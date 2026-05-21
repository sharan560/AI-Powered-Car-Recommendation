# =========================================================================
# Stage 1: Build Frontend Assets
# =========================================================================
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend

# Copy dependencies manifest
COPY frontend/package.json ./
# In case there's a package-lock.json or yarn.lock, copy if available
# We run npm install with legacy peer dependencies to prevent resolution errors
RUN npm install

# Copy source and build
COPY frontend/ ./
RUN npm run build

# =========================================================================
# Stage 2: Build and Assemble Python Backend
# =========================================================================
FROM python:3.10-slim
WORKDIR /app

# Install system dependencies for ChromaDB/Transformers compilation
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    git \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Copy and install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Create directories
RUN mkdir -p backend/chroma_db backend/dataset

# Copy backend application
COPY backend/ ./backend
COPY run.py .

# Copy static frontend build assets from Stage 1
COPY --from=frontend-builder /app/frontend/dist ./backend/app/static

# Set runtime environment variables
ENV HOST=0.0.0.0
ENV PORT=7860
ENV ENV=production
ENV PERSIST_DIRECTORY=backend/chroma_db
ENV DATASET_DIRECTORY=backend/dataset

# Expose Hugging Face Spaces default port
EXPOSE 7860

# Run FastAPI via startup controller
CMD ["python", "run.py"]
