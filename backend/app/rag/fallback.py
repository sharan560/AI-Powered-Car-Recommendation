import httpx
import urllib.parse
from bs4 import BeautifulSoup
from typing import List, Dict, Any

# Mock Database of Premium global cars to serve as local knowledge API fallback
MOCK_AUTOMOTIVE_API_DATA = {
    "tesla model s": {
        "Car Name": "Model S Plaid", "Brand": "Tesla", "Price": "1.2 Crores", "Top Speed": "322 km/h",
        "Performance": 10, "Comfort": 9, "Luxury": 9, "Mileage": "600 km range", "Fuel Type": "Electric", "Horsepower": 1020
    },
    "porsche 911": {
        "Car Name": "911 Turbo S", "Brand": "Porsche", "Price": "3.1 Crores", "Top Speed": "330 km/h",
        "Performance": 10, "Comfort": 8, "Luxury": 9, "Mileage": "9 km/l", "Fuel Type": "Petrol", "Horsepower": 640
    },
    "ferrari sf90": {
        "Car Name": "SF90 Stradale", "Brand": "Ferrari", "Price": "7.5 Crores", "Top Speed": "340 km/h",
        "Performance": 10, "Comfort": 6, "Luxury": 9, "Mileage": "6.1 km/l", "Fuel Type": "Hybrid", "Horsepower": 986
    },
    "hyundai ionic 5": {
        "Car Name": "Ioniq 5", "Brand": "Hyundai", "Price": "46 Lakhs", "Top Speed": "185 km/h",
        "Performance": 8, "Comfort": 9, "Luxury": 8, "Mileage": "480 km range", "Fuel Type": "Electric", "Horsepower": 325
    },
    "toyota fortuner": {
        "Car Name": "Fortuner Legender", "Brand": "Toyota", "Price": "48 Lakhs", "Top Speed": "175 km/h",
        "Performance": 7, "Comfort": 8, "Luxury": 7, "Mileage": "12 km/l", "Fuel Type": "Diesel", "Horsepower": 201
    }
}

def query_external_car_api(query: str) -> List[Dict[str, Any]]:
    """Simulates a call to a professional external automotive pricing and specs API."""
    query_lower = query.lower()
    matches = []
    for key, specs in MOCK_AUTOMOTIVE_API_DATA.items():
        if key in query_lower or specs["Brand"].lower() in query_lower:
            matches.append(specs)
    return matches

def search_duckduckgo_lite(query: str, max_results: int = 3) -> List[Dict[str, str]]:
    """Performs real-time web search fallback by scraping DuckDuckGo Lite. Returns title, url, and snippet."""
    url = "https://lite.duckduckgo.com/lite/"
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "Content-Type": "application/x-www-form-urlencoded"
    }
    # Formulate payload
    payload = {"q": f"{query} car specifications review"}
    
    try:
        # Perform HTTP call
        with httpx.Client(timeout=4.0) as client:
            response = client.post(url, data=payload, headers=headers)
            if response.status_code != 200:
                return []
            
            # Parse HTML
            soup = BeautifulSoup(response.text, "html.parser")
            snippets = soup.find_all("td", class_="result-snippet")
            links = soup.find_all("a", class_="result-link")
            
            results = []
            for i in range(min(len(snippets), len(links), max_results)):
                title = links[i].get_text(strip=True)
                href = links[i].get("href", "")
                snippet = snippets[i].get_text(strip=True)
                
                # Filter out relative or circular URLs
                if href.startswith("//"):
                    href = "https:" + href
                elif href.startswith("/"):
                    href = "https://duckduckgo.com" + href
                
                # Unquote URL redirect if DDG encodes it
                if "uddg=" in href:
                    parsed = urllib.parse.urlparse(href)
                    qs = urllib.parse.parse_qs(parsed.query)
                    if "uddg" in qs:
                        href = qs["uddg"][0]
                
                results.append({
                    "title": title,
                    "url": href,
                    "snippet": snippet
                })
            return results
    except Exception as e:
        print(f"[Warning] Web search fallback failed or timed out: {e}")
        return []

def get_merged_fallback_context(query: str) -> Dict[str, Any]:
    """Orchestrates web search and external API fallbacks. Merges and formats contexts."""
    web_results = search_duckduckgo_lite(query, max_results=3)
    api_results = query_external_car_api(query)
    
    context_blocks = []
    sources = []
    
    # 1. Format External API context
    if api_results:
        for car in api_results:
            desc = (
                f"[Source: External Auto API] The {car['Car Name']} by {car['Brand']} ({car['Fuel Type']}) costs "
                f"{car['Price']}. It outputs {car['Horsepower']} HP with top speed {car['Top Speed']}. "
                f"Comfort: {car['Comfort']}/10, Luxury: {car['Luxury']}/10, Mileage: {car['Mileage']}."
            )
            context_blocks.append(desc)
            sources.append({"source": f"External API - {car['Car Name']}", "url": "Simulated Live API"})
            
    # 2. Format Web Search context
    if web_results:
        for index, res in enumerate(web_results):
            desc = f"[Source: Web Search] Title: {res['title']}\nSnippet: {res['snippet']}"
            context_blocks.append(desc)
            sources.append({"source": f"Web: {res['title']}", "url": res["url"]})
            
    merged_text = "\n\n".join(context_blocks)
    
    return {
        "context": merged_text,
        "sources": sources,
        "api_triggered": len(api_results) > 0,
        "web_triggered": len(web_results) > 0
    }
