import { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config/constants";

export const useCompare = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);

  const performComparison = async (
    carA, 
    carB, 
    embeddingModel = "local", 
    llmModel = "gemini"
  ) => {
    if (!carA.trim() || !carB.trim()) {
      setError("Please specify both Car A and Car B names.");
      return;
    }

    setLoading(true);
    setError(null);
    setComparisonData(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/compare`, {
        car_a: carA,
        car_b: carB,
        embedding_model: embeddingModel,
        llm_model: llmModel
      });

      setComparisonData(response.data);
    } catch (err) {
      console.error("[Compare Hook] Analysis failed:", err);
      setError(
        err.response?.data?.detail || 
        "Failed to compile side-by-side comparison. Please check server connections."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetComparison = () => {
    setComparisonData(null);
    setError(null);
  };

  return { comparisonData, loading, error, performComparison, resetComparison };
};
