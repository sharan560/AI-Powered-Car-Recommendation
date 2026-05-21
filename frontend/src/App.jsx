import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import AIChat from "./pages/AIChat";
import CompareCars from "./pages/CompareCars";
import UploadDataset from "./pages/UploadDataset";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  
  // Shared global parameters for RAG execution
  const [embeddingModel, setEmbeddingModel] = useState("local");
  const [llmModel, setLlmModel] = useState("gemini");

  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return (
          <Home 
            embeddingModel={embeddingModel} 
            setActiveTab={setActiveTab} 
          />
        );
      case "chat":
        return (
          <AIChat 
            embeddingModel={embeddingModel} 
            setEmbeddingModel={setEmbeddingModel}
            llmModel={llmModel} 
            setLlmModel={setLlmModel}
          />
        );
      case "compare":
        return (
          <CompareCars 
            embeddingModel={embeddingModel} 
            llmModel={llmModel} 
          />
        );
      case "upload":
        return (
          <UploadDataset 
            embeddingModel={embeddingModel} 
          />
        );
      case "analytics":
        return (
          <AnalyticsDashboard 
            embeddingModel={embeddingModel} 
          />
        );
      default:
        return <Home embeddingModel={embeddingModel} setActiveTab={setActiveTab} />;
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case "home":
        return "System Command Center";
      case "chat":
        return "Automotive Conversational RAG";
      case "compare":
        return "Comparative Automobile Specs";
      case "upload":
        return "Dataset Vector Ingestion";
      case "analytics":
        return "Interactive Automotive Analytics";
      default:
        return "System Command Center";
    }
  };

  return (
    <div className="bg-[#070b13] min-h-screen text-slate-100 flex relative cyber-grid">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        embeddingModel={embeddingModel}
        llmModel={llmModel}
      />

      {/* Main Workspace Frame */}
      <main className="flex-1 ml-80 min-h-screen p-10 space-y-8 overflow-x-hidden relative">
        {/* Dynamic Glowing Cyber Background Blur Dots */}
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none z-0"></div>
        <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] rounded-full bg-purple-600/5 blur-[120px] pointer-events-none z-0"></div>

        {/* Global Page Header */}
        <header className="flex justify-between items-center border-b border-slate-800/80 pb-6 relative z-10">
          <div>
            <h1 className="text-2xl font-black font-display tracking-tight text-white uppercase">
              {getPageTitle()}
            </h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-1">
              Active Scope: <span className="text-cyan-400 font-bold">{embeddingModel} embeddings</span> + <span className="text-purple-400 font-bold">{llmModel} reasoning</span>
            </p>
          </div>
          
          {/* Neon Logo Badge */}
          <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-full border border-slate-800/60 shadow-inner">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse-glow"></span>
            <span className="tracking-widest uppercase font-mono">AUTOMOTIVE AGENT v1.0.0</span>
          </div>
        </header>

        {/* Render Active Dashboard Frame */}
        <div className="relative z-10">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
