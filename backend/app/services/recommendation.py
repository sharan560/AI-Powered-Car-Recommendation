from typing import List, Dict, Any, Optional
from backend.app.vectorstore.chroma_client import db_client
from backend.app.services.scoring import calculate_car_scores
from backend.app.llms.factory import get_llm_provider
import json

def get_structured_recommendations(
    embedding_name: str,
    llm_name: str,
    query_text: str,
    max_price: Optional[float] = None,
    fuel_preference: Optional[str] = None,
    brand_preference: Optional[str] = None,
    primary_priority: Optional[str] = None # 'performance', 'comfort', 'luxury', 'mileage', 'family', 'budget'
) -> Dict[str, Any]:
    """
    Ranks automobiles programmatically based on metadata thresholds,
    then uses the LLM to ground the recommendation profiles.
    """
    # 1. Fetch candidates from database
    # If a specific brand is requested, we can use metadata filtering or semantic matching
    filters = {}
    if fuel_preference and fuel_preference.lower() not in ("any", "all", ""):
        # Exact/capitalized mapping
        filters["fuel_type"] = fuel_preference.strip().title()
        
    # Query Chroma
    candidates = db_client.semantic_search(
        query=query_text, 
        provider_name=embedding_name, 
        top_k=20, # Pull a wide batch to filter programmatically
        filters=filters if filters else None
    )
    
    # In case Chroma is empty (e.g. no dataset indexed yet), return early empty recommendations
    if not candidates:
        # Try getting all cars in case query returned nothing
        all_cars = db_client.get_all_cars(provider_name=embedding_name)
        if all_cars:
            candidates = [{
                "id": c["id"], 
                "document": c["document"], 
                "metadata": c["metadata"], 
                "confidence": 0.8, 
                "distance": 0.2
            } for c in all_cars]
            
    if not candidates:
        return {
            "query_details": {
                "max_price": max_price,
                "fuel": fuel_preference,
                "priority": primary_priority
            },
            "recommendations": [],
            "ai_verdict": "No cars are indexed in the vector database yet. Please upload a dataset in the 'Upload' tab."
        }

    # 2. Filter and score programmatically (extremely robust!)
    scored_candidates = []
    for cand in candidates:
        meta = cand["metadata"]
        price = float(meta.get("price", 0.0))
        brand = str(meta.get("brand", "")).lower()
        
        # Budget check
        if max_price and price > max_price:
            continue
            
        # Brand preference filter
        if brand_preference and brand_preference.lower() not in ("any", "all", ""):
            if brand_preference.lower() not in brand:
                continue
                
        # Generate calculated metrics
        scores = calculate_car_scores(meta)
        scored_candidates.append({
            "id": cand["id"],
            "metadata": meta,
            "scores": scores,
            "confidence": cand["confidence"]
        })
        
    # 3. Sort candidates by user priorities
    priority = (primary_priority or "performance").strip().lower()
    if priority not in ("performance", "comfort", "luxury", "budget", "mileage", "family"):
        priority = "performance"
        
    # Sort descending by priority rating, break ties using standard performance rating
    scored_candidates.sort(key=lambda x: (x["scores"].get(priority, 5.0), x["scores"].get("performance", 5.0)), reverse=True)
    
    # Retain top 3 recommendations
    top_matches = scored_candidates[:3]
    
    # In case filters were too strict and left 0 cars, relax brand filters
    if not top_matches and scored_candidates:
        top_matches = scored_candidates[:3]
        
    if not top_matches:
        return {
            "query_details": {
                "max_price": max_price,
                "fuel": fuel_preference,
                "priority": priority
            },
            "recommendations": [],
            "ai_verdict": "No cars matched your exact budget and fuel filters. Try increasing your price range or switching fuel types."
        }
        
    # 4. Use LLM to generate conversational purchase guides
    llm = get_llm_provider(llm_name)
    
    cars_data_prompt = []
    for idx, c in enumerate(top_matches):
        meta = c["metadata"]
        scores = c["scores"]
        cars_data_prompt.append(
            f"Option #{idx+1}: {meta['car_name']} by {meta['brand']}\n"
            f"Specs: Price {meta['price_raw']}, Fuel {meta['fuel_type']}, Speed {meta['top_speed']} km/h, Mileage {meta['mileage_raw']}, HP {meta['horsepower']} HP\n"
            f"Ratings: Performance {scores['performance']}/10, Comfort {scores['comfort']}/10, Luxury {scores['luxury']}/10, Family {scores['family']}/10, Value {scores['budget']}/10"
        )
        
    prompt = (
        f"You are a luxury automotive advisor. The user is asking for car recommendations based on this query: '{query_text}'.\n"
        f"We filtered and ranked the top matches from our vector database:\n\n"
        f"{chr(10).join(cars_data_prompt)}\n\n"
        f"Generate a customized buyer report in JSON format. Return ONLY a valid JSON object matching the schema below. "
        f"Do not write markdown backticks, do not write comments, do not add introductory remarks.\n"
        f"{{\n"
        f"  \"ai_verdict\": \"A 3-sentence expert overview summarizing which option stands out best for their query '{query_text}'.\",\n"
        f"  \"reviews\": [\n"
        f"    {{\n"
        f"      \"car_name\": \"Name of Option 1\",\n"
        f"      \"why_recommended\": \"2-sentence explanation of how this car answers the user's specific request.\",\n"
        f"      \"pros\": [\"Pro 1\", \"Pro 2\"],\n"
        f"      \"cons\": [\"Con 1\", \"Con 2\"],\n"
        f"      \"best_use_case\": \"Description of who should buy this vehicle (e.g. daily highway commutes, track driving, city commutes)\"\n"
        f"    }},\n"
        f"    ... (repeat for other options)\n"
        f"  ]\n"
        f"}}"
    )
    
    try:
        raw_response = llm.generate(
            prompt, 
            system_instruction="You are an elite concierge automotive consultant."
        )
        raw_response = raw_response.strip()
        if raw_response.startswith("```"):
            lines = raw_response.split("\n")
            if lines[0].startswith("```"):
                lines = lines[1:]
            if lines[-1].strip() == "```":
                lines = lines[:-1]
            raw_response = "\n".join(lines).strip()
            
        ai_data = json.loads(raw_response)
        
        # Merge calculated scores and raw specs back into response
        for review in ai_data.get("reviews", []):
            match_name = review["car_name"].lower()
            # Find in top_matches
            for tm in top_matches:
                meta = tm["metadata"]
                if meta["car_name"].lower() in match_name or match_name in meta["car_name"].lower():
                    review["metadata"] = meta
                    review["scores"] = tm["scores"]
                    review["confidence"] = tm["confidence"]
                    break
            # Fallback if text mismatch
            if "metadata" not in review and top_matches:
                idx = len(ai_data["reviews"]) - 1
                tm = top_matches[min(idx, len(top_matches)-1)]
                review["metadata"] = tm["metadata"]
                review["scores"] = tm["scores"]
                review["confidence"] = tm["confidence"]
                
        return {
            "query_details": {
                "max_price": max_price,
                "fuel": fuel_preference,
                "priority": priority
            },
            "recommendations": ai_data.get("reviews", []),
            "ai_verdict": ai_data.get("ai_verdict", "Here are the top automobile recommendations compiled from our semantic inventory.")
        }
    except Exception as e:
        print(f"[Recommendation] LLM parsing failed or crashed: {e}")
        # Secure fallback JSON response
        reviews = []
        for tm in top_matches:
            meta = tm["metadata"]
            reviews.append({
                "car_name": meta["car_name"],
                "why_recommended": f"Matches the primary {priority} criteria and budget constraints successfully.",
                "pros": ["Excellent specifications", "Segment leading value"],
                "cons": ["Limited dealer customization options"],
                "best_use_case": f"Optimal for drivers prioritizing {priority}.",
                "metadata": meta,
                "scores": tm["scores"],
                "confidence": tm["confidence"]
            })
        return {
            "query_details": {"max_price": max_price, "fuel": fuel_preference, "priority": priority},
            "recommendations": reviews,
            "ai_verdict": f"Highly rated choices from our database scoped by your preference filters."
        }
