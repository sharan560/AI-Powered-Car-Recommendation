import os
import chromadb
import pandas as pd
from typing import List, Dict, Any, Optional
from backend.app.config import CHROMA_PERSIST_PATH, TOP_K_RETRIEVAL
from backend.app.embeddings.factory import get_embedding_provider
from backend.app.utils.helpers import row_to_text, parse_numeric

class ChromaDBClient:
    def __init__(self):
        """Initializes the persistent ChromaDB client using configured storage path."""
        self.client = chromadb.PersistentClient(path=CHROMA_PERSIST_PATH)
        
    def get_collection_name(self, provider_name: str) -> str:
        """Returns collection name scoped to the specific embedding provider."""
        # SQLite / Chroma requires alphanumerics, underscores or hyphens
        provider_safe = provider_name.strip().lower().replace("-", "_")
        return f"cars_{provider_safe}"
        
    def index_dataframe(self, df: pd.DataFrame, provider_name: str):
        """Indexes all rows of a pandas DataFrame into a specific provider collection."""
        collection_name = self.get_collection_name(provider_name)
        provider = get_embedding_provider(provider_name)
        
        # Drop existing collection to allow complete database overwriting
        try:
            self.client.delete_collection(name=collection_name)
            print(f"[Database] Reset existing collection: {collection_name}")
        except Exception:
            pass
            
        # Create a collection set to cosine space for similarity matching
        collection = self.client.create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"}
        )
        
        ids = []
        documents = []
        metadatas = []
        
        for idx, row in df.iterrows():
            row_dict = row.to_dict()
            car_name = str(row_dict.get("Car Name", "Unknown")).strip()
            
            # Primary document key identifier
            doc_id = f"car_{idx}_{car_name.lower().replace(' ', '_')}"
            doc_text = row_to_text(row_dict)
            
            # Map robust native metadata types (strings, floats/ints) for filtering
            metadata = {
                "car_name": car_name,
                "brand": str(row_dict.get("Brand", "Unknown")).strip(),
                "price": parse_numeric(row_dict.get("Price", 0.0)),
                "price_raw": str(row_dict.get("Price", "0")).strip(),
                "top_speed": parse_numeric(row_dict.get("Top Speed", 0.0)),
                "performance": parse_numeric(row_dict.get("Performance", 0.0)),
                "comfort": parse_numeric(row_dict.get("Comfort", 0.0)),
                "luxury": parse_numeric(row_dict.get("Luxury", 0.0)),
                "mileage": parse_numeric(row_dict.get("Mileage", 0.0)),
                "mileage_raw": str(row_dict.get("Mileage", "0")).strip(),
                "fuel_type": str(row_dict.get("Fuel Type", "Petrol")).strip(),
                "horsepower": parse_numeric(row_dict.get("Horsepower", 0.0))
            }
            
            ids.append(doc_id)
            documents.append(doc_text)
            metadatas.append(metadata)
            
        print(f"[Embedding] Batch generating {len(documents)} vectors using provider: {provider_name}...")
        embeddings = provider.embed_documents(documents)
        
        # Batch insert into ChromaDB to ensure fast memory transfers
        chunk_size = 100
        for i in range(0, len(ids), chunk_size):
            collection.add(
                ids=ids[i:i+chunk_size],
                embeddings=embeddings[i:i+chunk_size],
                documents=documents[i:i+chunk_size],
                metadatas=metadatas[i:i+chunk_size]
            )
            
        print(f"[Database] Successful indexing! Generated {len(ids)} documents in collection '{collection_name}'")

    def semantic_search(
        self, 
        query: str, 
        provider_name: str, 
        top_k: int = TOP_K_RETRIEVAL, 
        filters: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """Queries the active Chroma collection and scales distances into confidence margins."""
        collection_name = self.get_collection_name(provider_name)
        
        try:
            collection = self.client.get_collection(name=collection_name)
        except Exception:
            print(f"[Database] Warning: Collection '{collection_name}' does not exist yet. Index a CSV first.")
            return []
            
        # Extract query vector
        provider = get_embedding_provider(provider_name)
        query_vector = provider.embed_query(query)
        
        # Query collection
        results = collection.query(
            query_embeddings=[query_vector],
            n_results=top_k,
            where=filters
        )
        
        formatted_results = []
        if results and "documents" in results and results["documents"]:
            docs = results["documents"][0]
            metas = results["metadatas"][0]
            ids = results["ids"][0]
            # Cosine distance in Chroma ranges [0.0, 2.0]. Perfect match distance = 0.0
            distances = results["distances"][0] if "distances" in results else [1.0] * len(docs)
            
            for i in range(len(docs)):
                dist = distances[i]
                # Scale cosine distance [0, 2] to confidence [0, 1]
                # Formula: Confidence = 1.0 - (distance / 2.0). If distance is negative or >2, clamp.
                confidence = max(0.0, min(1.0, 1.0 - (dist / 2.0)))
                # Chroma's cosine metric is sometimes scaled as 1 - cosine, so distance is [0, 1].
                # Let's adjust confidence as a direct inverse if it's less than 1.0
                confidence = max(0.0, min(1.0, 1.0 - dist))
                
                formatted_results.append({
                    "id": ids[i],
                    "document": docs[i],
                    "metadata": metas[i],
                    "distance": dist,
                    "confidence": confidence
                })
                
        return formatted_results

    def get_all_cars(self, provider_name: str) -> List[Dict[str, Any]]:
        """Extracts all items in the specific collection."""
        collection_name = self.get_collection_name(provider_name)
        try:
            collection = self.client.get_collection(name=collection_name)
            data = collection.get()
            cars = []
            if data and "ids" in data:
                for i in range(len(data["ids"])):
                    cars.append({
                        "id": data["ids"][i],
                        "document": data["documents"][i] if "documents" in data else "",
                        "metadata": data["metadatas"][i] if "metadatas" in data else {}
                    })
            return cars
        except Exception:
            return []

# Singleton Global Database Client
db_client = ChromaDBClient()
