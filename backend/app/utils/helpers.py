import re
import pandas as pd
from typing import Dict, Any, List

def parse_numeric(val: Any, default: float = 0.0) -> float:
    """Extracts floating point numbers from strings (e.g. '50 Lakhs' -> 50.0, '250 km/h' -> 250.0)."""
    if pd.isna(val) or val is None:
        return default
    if isinstance(val, (int, float)):
        return float(val)
    
    val_str = str(val).lower().strip()
    
    # Check for lakh conversion (if explicitly specified in text or price domain)
    is_lakhs = "lakh" in val_str or "lakhs" in val_str
    
    # Extract first sequence of digits/dots
    match = re.search(r"[-+]?\d*\.\d+|\d+", val_str)
    if match:
        number = float(match.group())
        return number
    
    return default

def validate_car_csv(df: pd.DataFrame) -> List[str]:
    """Validates if the CSV dataframe has the required columns."""
    required_cols = [
        "Car Name", "Brand", "Price", "Top Speed", 
        "Performance", "Comfort", "Luxury", "Mileage", 
        "Fuel Type", "Horsepower"
    ]
    missing = [col for col in required_cols if col not in df.columns]
    return missing

def row_to_text(row: Dict[str, Any]) -> str:
    """Converts a car database row into a descriptive semantic document block."""
    car_name = row.get("Car Name", "Unknown Car")
    brand = row.get("Brand", "Unknown Brand")
    price = row.get("Price", "Contact Dealer")
    top_speed = row.get("Top Speed", "N/A")
    perf = row.get("Performance", "N/A")
    comfort = row.get("Comfort", "N/A")
    luxury = row.get("Luxury", "N/A")
    mileage = row.get("Mileage", "N/A")
    fuel = row.get("Fuel Type", "N/A")
    hp = row.get("Horsepower", "N/A")
    
    return (
        f"The {car_name} manufactured by {brand} is a high-quality {fuel} car priced at approximately {price}. "
        f"It possesses an engine output of {hp} Horsepower (HP), allowing a top speed of {top_speed}. "
        f"In terms of running efficiency, it offers a fuel economy/mileage of {mileage}. "
        f"On professional evaluation metrics (rated out of 10), it secures a performance rating of {perf}/10, "
        f"a ride comfort rating of {comfort}/10, and a premium luxury rating of {luxury}/10."
    )
