import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config/constants";

export default function Sidebar({ activeTab, setActiveTab, embeddingModel, llmModel }) {
  const [health, setHealth] = useState({
    status: "connecting",
    ollama_status: "offline",
    database_file_active: false,
    gemini_api_configured: false
  });

  const checkHealth = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/health`);
      setHealth(response.data);
    } catch (err) {
      setHealth({
        status: "offline",
        ollama_status: "offline",
        database_file_active: false,
        gemini_api_configured: false
      });
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    { id: "home", label: "Dashboard Home", icon: "📊" },
    { id: "chat", label: "AI RAG Chat", icon: "💬" },
    { id: "compare", label: "Compare Cars", icon: "⚔️" },
    { id: "upload", label: "Upload CSV", icon: "📁" },
    { id: "analytics", label: "Analytics Hub", icon: "📈" }
  ];

  return (
    <aside className="w-80 h-screen fixed left-0 top-0 bg-[#0c1220]/75 backdrop-blur-lg border-r border-slate-800/80 flex flex-col justify-between p-6 z-40">
      <div>
        {/* Futuristic Brand Logo */}
        <div className="flex items-center space-x-3 mb-10 group cursor-pointer">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 via-sky-500 to-purple-600 flex items-center justify-center text-2xl shadow-cyan-glow group-hover:scale-105 transition-transform duration-300">
            🏎️
          </div>
          <div>
            <h1 className="text-xl font-bold font-display tracking-tight text-white group-hover:text-cyan-400 transition-colors">
              GEARBOX AI
            </h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">
              HYBRID MULTI-RAG SYSTEM
            </p>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="space-y-2">
          <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest px-3 mb-3">
            Core Modules
          </p>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-4 px-4 py-3 rounded-xl transition-all duration-300 text-left font-medium ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-500/20 to-purple-600/10 border-l-4 border-cyan-500 text-cyan-400 shadow-cyan-glow/5"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/30 border-l-4 border-transparent"
                }`}
              >
                <span className="text-xl">{tab.icon}</span>
                <span className="text-sm font-sans tracking-wide">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* RAG Server Health Status Log */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800/60 bg-slate-900/40">
        <h3 className="text-[11px] text-slate-400 uppercase tracking-widest font-bold mb-3 flex items-center justify-between">
          <span>System Status</span>
          <span className="flex h-2 w-2 relative">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              health.status === "healthy" ? "bg-emerald-400" : "bg-rose-400"
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${
              health.status === "healthy" ? "bg-emerald-500" : "bg-rose-500"
            }`}></span>
          </span>
        </h3>
        
        <div className="space-y-2 text-xs font-sans text-slate-400">
          <div className="flex justify-between">
            <span>RAG Engine:</span>
            <span className={health.status === "healthy" ? "text-emerald-400 font-semibold" : "text-rose-400"}>
              {health.status === "healthy" ? "Active" : "Offline"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Chroma VectorDB:</span>
            <span className={health.database_file_active ? "text-cyan-400" : "text-slate-500"}>
              {health.database_file_active ? "Synced" : "Empty Index"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Gemini API:</span>
            <span className={health.gemini_api_configured ? "text-purple-400" : "text-slate-500"}>
              {health.gemini_api_configured ? "Ready" : "Not Set"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Ollama:</span>
            <span className={health.ollama_status === "online" ? "text-cyan-400" : "text-slate-500"}>
              {health.ollama_status === "online" ? "Running" : "Offline"}
            </span>
          </div>
        </div>

        {/* Selected Config Info */}
        <div className="mt-4 pt-3 border-t border-slate-800/60 text-[10px] text-slate-500 flex flex-col space-y-1">
          <div>Embedding: <span className="text-cyan-500 font-mono capitalize">{embeddingModel}</span></div>
          <div>Orchestrator: <span className="text-purple-500 font-mono capitalize">{llmModel}</span></div>
        </div>
      </div>
    </aside>
  );
}
