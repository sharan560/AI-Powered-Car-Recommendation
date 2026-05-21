import React, { useState, useRef, useEffect } from "react";
import { useChat } from "../hooks/useChat";
import { EMBEDDING_MODELS, LLM_MODELS } from "../config/constants";

export default function AIChat({ 
  embeddingModel, 
  setEmbeddingModel, 
  llmModel, 
  setLlmModel 
}) {
  const [queryInput, setQueryInput] = useState("");
  const [sessionId, setSessionId] = useState("default_user_session");
  const { messages, loading, error, sendMessage, clearHistory } = useChat();
  const chatEndRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!queryInput.trim() || loading) return;

    sendMessage(queryInput, sessionId, embeddingModel, llmModel);
    setQueryInput("");
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[calc(100vh-140px)]">
      
      {/* Dynamic Configuration Control Panel (Left) */}
      <div className="lg:col-span-1 space-y-6 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold font-display text-white uppercase tracking-widest flex items-center space-x-2">
              <span>🎛️ RAG Playground</span>
            </h2>
            
            {/* LLM Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">Automotive Intelligence LLM</label>
              <select
                value={llmModel}
                onChange={(e) => setLlmModel(e.target.value)}
                className="w-full bg-[#080c14] border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 placeholder-slate-600 transition-all font-sans"
              >
                {LLM_MODELS.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500">
                {LLM_MODELS.find(m => m.id === llmModel)?.desc}
              </p>
            </div>

            {/* Embedding Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">Embedding Vectorizer</label>
              <select
                value={embeddingModel}
                onChange={(e) => setEmbeddingModel(e.target.value)}
                className="w-full bg-[#080c14] border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 placeholder-slate-600 transition-all font-sans"
              >
                {EMBEDDING_MODELS.map((emb) => (
                  <option key={emb.id} value={emb.id}>
                    {emb.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500">
                {EMBEDDING_MODELS.find(e => e.id === embeddingModel)?.desc}
              </p>
            </div>

            {/* Session ID input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">Session Context ID</label>
              <input
                type="text"
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                className="w-full bg-[#080c14] border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono"
              />
              <p className="text-[10px] text-slate-500">Controls sliding window conversation tracks.</p>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Metrics Parameters</h3>
            <div className="space-y-2 text-xs font-sans text-slate-400">
              <div className="flex justify-between">
                <span>RAG Similarity Cutoff:</span>
                <span className="text-cyan-400 font-mono font-bold">0.65</span>
              </div>
              <div className="flex justify-between">
                <span>Max Context Turns:</span>
                <span className="text-purple-400 font-mono">5 Depth</span>
              </div>
            </div>
          </div>
        </div>

        {/* Clear memory control */}
        <button
          onClick={() => clearHistory(sessionId)}
          disabled={loading}
          className="w-full bg-slate-900/50 hover:bg-slate-800/80 text-rose-400 border border-slate-800 hover:border-rose-950 px-4 py-3 rounded-xl transition-all duration-300 text-xs uppercase font-bold tracking-wider disabled:opacity-50"
        >
          🧹 Reset Chat Memory
        </button>
      </div>

      {/* Main Conversational Thread UI (Right) */}
      <div className="lg:col-span-3 glass-panel rounded-3xl border border-slate-800/80 flex flex-col justify-between overflow-hidden bg-slate-950/20 relative">
        
        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[calc(100vh-280px)]">
          {messages.map((msg, index) => {
            const isAI = msg.role === "assistant";
            return (
              <div
                key={index}
                className={`flex flex-col space-y-2 ${isAI ? "items-start" : "items-end"}`}
              >
                {/* Bubble Container */}
                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-sm font-sans leading-relaxed ${
                    isAI
                      ? "bg-slate-900/80 border border-slate-800/80 text-slate-100"
                      : "bg-gradient-to-r from-cyan-500/20 to-sky-600/30 border border-cyan-500/30 text-slate-100"
                  }`}
                >
                  {/* Message Content with simple Markdown bold rendering */}
                  <p className="whitespace-pre-line leading-relaxed">
                    {msg.content}
                  </p>
                  
                  {/* Dynamic Fallback Warnings & RAG metrics inside bubble */}
                  {isAI && (msg.confidence_score > 0 || msg.fallback_activated) && (
                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap gap-2 items-center">
                      
                      {/* RAG Fallback Alert */}
                      {msg.fallback_activated ? (
                        <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold uppercase tracking-wider">
                          ⚠️ Web Search Fallback Triggered
                        </span>
                      ) : (
                        <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold uppercase tracking-wider">
                          🛡️ Grounded Database Context
                        </span>
                      )}

                      {/* Confidence Score Tag */}
                      {msg.confidence_score > 0 && (
                        <span className="text-[9px] px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono">
                          🎯 Confidence: {Math.round(msg.confidence_score * 100)}%
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Citations / Source Cards Dropdown */}
                {isAI && msg.sources && msg.sources.length > 0 && (
                  <details className="w-[85%] group transition-all">
                    <summary className="text-[10px] text-slate-500 hover:text-cyan-400 font-bold uppercase tracking-widest cursor-pointer list-none flex items-center space-x-1 outline-none">
                      <span>📚 View {msg.sources.length} RAG Sources</span>
                      <span className="group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#090d16]/60 p-3 rounded-xl border border-slate-800/80 max-h-40 overflow-y-auto">
                      {msg.sources.map((src, sIdx) => (
                        <div key={sIdx} className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-900 flex flex-col space-y-1">
                          <span className="text-[11px] font-bold text-slate-300 truncate">{src.source}</span>
                          <span className="text-[9px] font-mono text-slate-500 truncate">
                            {src.url === "Local DB" ? (
                              <span className="text-cyan-500/80">Local Database Vector</span>
                            ) : (
                              <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">
                                {src.url}
                              </a>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            );
          })}

          {/* Chat Loading Animation */}
          {loading && (
            <div className="flex flex-col space-y-2 items-start">
              <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 text-sm font-sans flex items-center space-x-3">
                <span className="text-slate-400">Synthesizing dynamic automotive context...</span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                </span>
              </div>
            </div>
          )}

          {/* Anchor pointer for scrolling */}
          <div ref={chatEndRef} />
        </div>

        {/* Dynamic Chat Input Bar */}
        <form onSubmit={handleSubmit} className="p-6 border-t border-slate-800/80 bg-slate-900/20 flex space-x-4">
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            disabled={loading}
            placeholder="Search, compare, or request vehicle reviews (e.g. 'SUV under 40 Lakhs with Comfort priority')..."
            className="flex-1 bg-[#080c14] border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-xl px-5 py-4 text-sm text-slate-100 placeholder-slate-500 transition-all font-sans disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !queryInput.trim()}
            className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold px-6 py-4 rounded-xl shadow-cyan-glow disabled:opacity-50 transition-all uppercase text-xs tracking-wider font-display flex items-center space-x-2"
          >
            <span>Send</span>
            <span>🚀</span>
          </button>
        </form>
      </div>
    </div>
  );
}
