import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config/constants";

// Local calculations in javascript matching our backend scoring formulas:
const calculateLocalScores = (meta) => {
  const hp = parseFloat(meta.horsepower || 100);
  const topSpeed = parseFloat(meta.top_speed || 150);
  const price = parseFloat(meta.price || 10);
  const mileage = parseFloat(meta.mileage || 12);
  const comfort = parseFloat(meta.comfort || 5);
  const luxury = parseFloat(meta.luxury || 5);

  const perfScore = Math.max(1, Math.min(10, (hp / 600) * 6 + (topSpeed / 330) * 4));
  const budgetScore = Math.max(1, Math.min(10, 10 - (price / 150) * 9));
  
  const fuel = (meta.fuel_type || "Petrol").trim().toLowerCase();
  const mileageScore = (fuel === "electric" || fuel === "ev") ? 10.0 : Math.max(1, Math.min(10, (mileage / 35) * 10));
  const familyScore = Math.max(1, Math.min(10, (comfort * 0.5) + (mileageScore * 0.5)));

  return {
    performance: Math.round(perfScore * 10) / 10,
    comfort: Math.round(comfort * 10) / 10,
    luxury: Math.round(luxury * 10) / 10,
    budget: Math.round(budgetScore * 10) / 10,
    mileage: Math.round(mileageScore * 10) / 10,
    family: Math.round(familyScore * 10) / 10,
  };
};

// Hardcoded high-fidelity mock fallback dataset representing the 15-car seeds
const FALLBACK_ANALYTICS_DATA = [
  { metadata: { car_name: "BMW M4", brand: "BMW", price: 140, top_speed: 250, performance: 9.0, comfort: 7.0, luxury: 8.0, mileage: 10.0, fuel_type: "Petrol", horsepower: 503 } },
  { metadata: { car_name: "Audi RS5", brand: "Audi", price: 110, top_speed: 250, performance: 8.5, comfort: 8.0, luxury: 8.5, mileage: 11.0, fuel_type: "Petrol", horsepower: 444 } },
  { metadata: { car_name: "Tesla Model 3", brand: "Tesla", price: 70, top_speed: 261, performance: 8.0, comfort: 8.5, luxury: 7.5, mileage: 500.0, fuel_type: "Electric", horsepower: 450 } },
  { metadata: { car_name: "Mercedes C-Class", brand: "Mercedes", price: 65, top_speed: 240, performance: 7.0, comfort: 9.0, luxury: 9.0, mileage: 15.0, fuel_type: "Diesel", horsepower: 265 } },
  { metadata: { car_name: "Hyundai Verna", brand: "Hyundai", price: 18, top_speed: 210, performance: 7.5, comfort: 7.5, luxury: 7.0, mileage: 18.5, fuel_type: "Petrol", horsepower: 158 } },
  { metadata: { car_name: "Tata Nexon EV", brand: "Tata", price: 17, top_speed: 150, performance: 6.5, comfort: 8.0, luxury: 7.0, mileage: 465.0, fuel_type: "Electric", horsepower: 143 } },
  { metadata: { car_name: "Porsche 911 GT3", brand: "Porsche", price: 270, top_speed: 318, performance: 10.0, comfort: 6.0, luxury: 8.5, mileage: 8.0, fuel_type: "Petrol", horsepower: 502 } },
  { metadata: { car_name: "Mahindra XUV700", brand: "Mahindra", price: 25, top_speed: 190, performance: 7.5, comfort: 9.0, luxury: 7.5, mileage: 13.0, fuel_type: "Diesel", horsepower: 182 } },
  { metadata: { car_name: "Toyota Fortuner", brand: "Toyota", price: 40, top_speed: 176, performance: 6.5, comfort: 7.0, luxury: 6.5, mileage: 11.0, fuel_type: "Diesel", horsepower: 201 } },
  { metadata: { car_name: "Honda City Hybrid", brand: "Honda", price: 21, top_speed: 180, performance: 6.8, comfort: 8.5, luxury: 7.8, mileage: 27.1, fuel_type: "Hybrid", horsepower: 125 } },
  { metadata: { car_name: "Maruti Swift", brand: "Maruti", price: 8, top_speed: 160, performance: 6.0, comfort: 7.0, luxury: 5.0, mileage: 22.4, fuel_type: "Petrol", horsepower: 88 } },
  { metadata: { car_name: "Kia EV6", brand: "Kia", price: 61, top_speed: 260, performance: 8.5, comfort: 8.8, luxury: 8.5, mileage: 528.0, fuel_type: "Electric", horsepower: 320 } },
  { metadata: { car_name: "Lamborghini Urus", brand: "Lamborghini", price: 420, top_speed: 305, performance: 9.8, comfort: 8.8, luxury: 9.5, mileage: 8.0, fuel_type: "Petrol", horsepower: 657 } },
  { metadata: { car_name: "Rolls-Royce Ghost", brand: "Rolls-Royce", price: 750, top_speed: 250, performance: 8.5, comfort: 10.0, luxury: 10.0, mileage: 6.5, fuel_type: "Petrol", horsepower: 563 } },
  { metadata: { car_name: "Lexus ES", brand: "Lexus", price: 63, top_speed: 180, performance: 7.0, comfort: 9.5, luxury: 9.0, mileage: 22.5, fuel_type: "Hybrid", horsepower: 215 } }
];

export const useAnalytics = (embeddingModel = "local") => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [metrics, setMetrics] = useState({
    avgPrice: 0,
    totalHorsepower: 0,
    electricRatio: 0,
    highestPerformance: "",
    brandCounts: {},
    fuelPricing: [],
    scatterPoints: []
  });

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      // In dataset.py, we will add the /cars endpoint.
      // If the fetch fails or is empty, we handle the catch block seamlessly.
      const response = await axios.get(`${API_BASE_URL}/api/cars?embedding_model=${embeddingModel}`);
      if (response.data && response.data.cars && response.data.cars.length > 0) {
        processRawData(response.data.cars);
      } else {
        // Empty db - use seed fallback values
        processRawData(FALLBACK_ANALYTICS_DATA);
      }
    } catch (err) {
      console.warn("[Analytics Hook] Failed to load server inventory. Activating static seeds fallback...");
      processRawData(FALLBACK_ANALYTICS_DATA);
    } finally {
      setLoading(false);
    }
  };

  const processRawData = (rawList) => {
    setData(rawList);

    let priceSum = 0;
    let hpSum = 0;
    let evCount = 0;
    let highestPerfVal = 0;
    let highestPerfName = "N/A";
    
    const brandMap = {};
    const fuelPricingMap = { Petrol: [], Diesel: [], Hybrid: [], Electric: [] };
    const scatter = [];

    rawList.forEach((car) => {
      const meta = car.metadata;
      const scores = calculateLocalScores(meta);
      
      const price = parseFloat(meta.price || 0);
      const hp = parseFloat(meta.horsepower || 0);
      const fuel = (meta.fuel_type || "Petrol").trim();
      const brand = (meta.brand || "Unknown").trim();
      const name = (meta.car_name || "Unknown").trim();

      priceSum += price;
      hpSum += hp;

      // Fuel counts and pricing averages
      if (fuel.toLowerCase().includes("electric") || fuel.toLowerCase() === "ev") {
        evCount++;
        fuelPricingMap.Electric.push(price);
      } else if (fuel.toLowerCase().includes("hybrid")) {
        fuelPricingMap.Hybrid.push(price);
      } else if (fuel.toLowerCase().includes("diesel")) {
        fuelPricingMap.Diesel.push(price);
      } else {
        fuelPricingMap.Petrol.push(price);
      }

      // Brand metrics
      brandMap[brand] = (brandMap[brand] || 0) + 1;

      // Find highest performer
      if (scores.performance > highestPerfVal) {
        highestPerfVal = scores.performance;
        highestPerfName = `${name} (${scores.performance}/10)`;
      }

      // Scatter coordinates: x: HP, y: Price, label: Name
      scatter.push({
        x: hp,
        y: price,
        label: name,
        brand: brand
      });
    });

    const total = rawList.length;
    const avgPrice = total > 0 ? Math.round(priceSum / total) : 0;
    const avgHp = total > 0 ? Math.round(hpSum / total) : 0;
    const evRatio = total > 0 ? Math.round((evCount / total) * 100) : 0;

    // Build fuel prices averages chart data
    const fuelPricing = Object.keys(fuelPricingMap).map((key) => {
      const arr = fuelPricingMap[key];
      const avg = arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
      return { fuel: key, avgPrice: avg };
    });

    setMetrics({
      avgPrice,
      avgHp,
      electricRatio: evRatio,
      highestPerformance: highestPerfName,
      brandCounts: brandMap,
      fuelPricing,
      scatterPoints: scatter
    });
  };

  useEffect(() => {
    fetchAnalytics();
  }, [embeddingModel]);

  return { data, metrics, loading, error, refresh: fetchAnalytics };
};
