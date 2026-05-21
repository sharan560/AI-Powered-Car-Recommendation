from typing import Dict, Any

def calculate_car_scores(metadata: Dict[str, Any]) -> Dict[str, float]:
    """
    Calculates six structured ratings (1-10) using weighted automotive mathematical formulas:
    - Performance
    - Comfort
    - Luxury
    - Budget (Value for Money)
    - Mileage Efficiency
    - Family Friendliness
    """
    # Extract numerical specs with defaults
    hp = float(metadata.get("horsepower", 100.0))
    top_speed = float(metadata.get("top_speed", 150.0))
    price = float(metadata.get("price", 10.0))  # Assumed in Lakhs
    mileage = float(metadata.get("mileage", 12.0)) # Assumed in km/l
    
    comfort_raw = float(metadata.get("comfort", 5.0))
    luxury_raw = float(metadata.get("luxury", 5.0))
    
    # 1. Performance Rating: Blend Horsepower (60% weight) and Top Speed (40% weight)
    # Scaled against sports metrics (e.g. 600 HP and 330 km/h)
    perf_factor = (hp / 600.0) * 6.0 + (top_speed / 330.0) * 4.0
    performance_score = max(1.0, min(10.0, perf_factor))
    
    # 2. Comfort Rating: Direct mapping with clamping
    comfort_score = max(1.0, min(10.0, comfort_raw))
    
    # 3. Luxury Rating: Direct mapping with clamping
    luxury_score = max(1.0, min(10.0, luxury_raw))
    
    # 4. Budget Score (Value for Money): Higher score for lower prices!
    # Scaled so that a car under 10 Lakhs gets near 10, and a car above 1.5 Crores (150 Lakhs) gets near 1.
    budget_factor = 10.0 - (price / 150.0) * 9.0
    budget_score = max(1.0, min(10.0, budget_factor))
    
    # 5. Mileage Score: Scaled relative to super-efficient hatchbacks (35 km/l)
    # Electric cars might have raw mileage values showing high range, let's treat electric fuel type with static 10.0 mileage rating!
    fuel_type = str(metadata.get("fuel_type", "Petrol")).strip().lower()
    if fuel_type in ("electric", "ev"):
        mileage_score = 10.0
    else:
        mileage_factor = (mileage / 35.0) * 10.0
        mileage_score = max(1.0, min(10.0, mileage_factor))
        
    # 6. Family Friendly Score: Combines Ride Comfort (50% weight) and Fuel/Mileage rating (50% weight)
    family_factor = (comfort_score * 0.5) + (mileage_score * 0.5)
    family_score = max(1.0, min(10.0, family_factor))
    
    return {
        "performance": round(performance_score, 1),
        "comfort": round(comfort_score, 1),
        "luxury": round(luxury_score, 1),
        "budget": round(budget_score, 1),
        "mileage": round(mileage_score, 1),
        "family": round(family_score, 1)
    }
