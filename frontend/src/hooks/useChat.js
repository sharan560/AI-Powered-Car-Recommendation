import { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config/constants";

export const useChat = () => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I am your AI Automotive Specialist. I am powered by a Hybrid Multi-Source RAG Pipeline.\n\nAsk me anything! For example:\n* *'Best luxury SUV under 50 Lakhs'* \n* *'Compare BMW M4 and Audi RS5'* \n* *'Fastest electric sports car'*",
      sources: [],
      fallback_activated: false,
      confidence_score: 1.0
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async (
    query, 
    sessionId = "default", 
    embeddingModel = "local", 
    llmModel = "gemini"
  ) => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);

    // 1. Instantly append user message to feed
    const userMsg = { role: "user", content: query };
    setMessages((prev) => [...prev, userMsg]);

    try {
      // 2. Call FastAPI RAG Chat endpoint
      const response = await axios.post(`${API_BASE_URL}/api/chat`, {
        query,
        session_id: sessionId,
        embedding_model: embeddingModel,
        llm_model: llmModel
      });

      // 3. Append assistant response with meta fields (sources, RAG fallback indicators)
      const assistantMsg = {
        role: "assistant",
        content: response.data.answer,
        sources: response.data.sources || [],
        fallback_activated: response.data.fallback_activated || false,
        confidence_score: response.data.confidence_score || 0.0
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("[Chat Hook] API Failure:", err);
      const errDetail = err.response?.data?.detail || "Connection lost. Please make sure the backend is active.";
      
      setError(errDetail);
      
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `🚨 **API Request Failed**: ${errDetail}\n\n*Check that your API keys are configured and check backend server console logs.*`,
          sources: [],
          fallback_activated: false,
          confidence_score: 0.0
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async (sessionId = "default") => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/chat/clear`, { session_id: sessionId });
      setMessages([
        {
          role: "assistant",
          content: "Conversational RAG memory buffer has been cleared. Ask a new query!",
          sources: [],
          fallback_activated: false,
          confidence_score: 1.0
        }
      ]);
      setError(null);
    } catch (err) {
      console.error("[Chat Hook] Reset failed:", err);
      setError("Failed to clear chat memory buffer.");
    } finally {
      setLoading(false);
    }
  };

  return { messages, loading, error, sendMessage, clearHistory };
};
