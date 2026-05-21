import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config/constants";

export default function Home({ embeddingModel, setActiveTab }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [featuredCars, setFeaturedCars] = useState([]);

  // Popular featured cars as fallback showcase
  const defaultShowcase = [
    { brand: "Porsche", car_name: "911 GT3", price_raw: "2.7 Crores", fuel_type: "Petrol", top_speed: 318, horsepower: 502 },
    { brand: "Tesla", car_name: "Model 3", price_raw: "70 Lakhs", fuel_type: "Electric", top_speed: 261, horsepower: 450 },
    { brand: "Rolls-Royce", car_name: "Ghost", price_raw: "7.5 Crores", fuel_type: "Petrol", top_speed: 250, horsepower: 563 },
    { brand: "Honda", car_name: "City Hybrid", price_raw: "21 Lakhs", fuel_type: "Hybrid", top_speed: 180, horsepower: 125 }
  ];

  const fetchFeatured = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/cars?embedding_model=${embeddingModel}`);
      if (response.data?.cars && response.data.cars.length > 0) {
        // Take top 4 items
        setFeaturedCars(response.data.cars.slice(0, 4).map(c => c.metadata));
      } else {
        setFeaturedCars(defaultShowcase);
      }
    } catch (err) {
      setFeaturedCars(defaultShowcase);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/semantic-search`, {
        query: searchQuery,
        embedding_model: embeddingModel,
        top_k: 4
      });
      setSearchResults(response.data.results);
    } catch (err) {
      console.error("Semantic search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatured();
  }, [embeddingModel]);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-cyan-500/10 via-purple-600/5 to-transparent border border-slate-800/80 p-8 md:p-12 cyber-grid">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wider uppercase">
            <span>✨ SYSTEM SEEDED & FULLY OPERATIONAL</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black font-display tracking-tight leading-none text-white">
            Hybrid Multi-LLM RAG <br />
            <span className="gradient-text">Automotive Intelligence</span>
          </h1>
          
          <p className="text-slate-400 text-base leading-relaxed font-sans max-w-2xl">
            Experience the next generation of car recommendation search engines. By combining vector 
            semantic database checks with real-time fallbacks to web search and LLMs, 
            Gearbox AI ensures bulletproof, hallucination-free decisions.
          </p>

          {/* Quick Input Search Box */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 pt-4">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ask me: 'Best luxury SUV under 50 Lakhs' or 'Fastest electric sports car'..."
                className="w-full bg-[#090d16] border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-xl px-5 py-4 pl-12 text-sm text-slate-100 placeholder-slate-500 transition-all font-sans focus:shadow-cyan-glow"
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500">🔍</span>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold px-8 py-4 rounded-xl shadow-cyan-glow hover:scale-[1.02] transition-all text-sm uppercase tracking-wider flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? "Searching..." : "Vector Search"}</span>
            </button>
          </form>
        </div>
      </section>

      {/* Semantic Search Results Section */}
      {searchResults.length > 0 && (
        <section className="space-y-6">
          <div className="flex justify-between items-center border-b border-slate-800/80 pb-4">
            <h2 className="text-xl font-bold font-display text-white flex items-center space-x-2">
              <span>🎯 Search Matches</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-semibold uppercase tracking-wider font-mono">
                {searchResults.length} Found
              </span>
            </h2>
            <button 
              onClick={() => setSearchResults([])}
              className="text-xs text-slate-400 hover:text-cyan-400 transition-colors uppercase tracking-wider font-bold"
            >
              Clear Results
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {searchResults.map((result) => {
              const meta = result.metadata;
              return (
                <div key={result.id} className="glass-panel hover:bg-cyber-cardHover rounded-2xl border border-slate-800 hover:border-cyan-500/50 p-6 flex flex-col justify-between space-y-4 hover:shadow-cyan-glow/5 group transition-all duration-300">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{meta.brand}</span>
                      <span className="text-xs text-cyan-400 font-mono font-bold bg-cyan-950/45 px-2 py-0.5 rounded border border-cyan-800/30">
                        {Math.round(result.confidence * 100)}% Match
                      </span>
                    </div>
                    <h3 className="text-lg font-bold font-display text-white group-hover:text-cyan-400 transition-colors">
                      {meta.car_name}
                    </h3>
                  </div>
                  
                  <div className="space-y-2 pt-2 border-t border-slate-800/60 text-xs font-sans text-slate-400">
                    <div className="flex justify-between"><span>Price:</span><span className="text-slate-200 font-semibold">{meta.price_raw}</span></div>
                    <div className="flex justify-between"><span>Fuel:</span><span className="text-slate-200">{meta.fuel_type}</span></div>
                    <div className="flex justify-between"><span>Horsepower:</span><span className="text-slate-200">{meta.horsepower} HP</span></div>
                    <div className="flex justify-between"><span>Top Speed:</span><span className="text-slate-200">{meta.top_speed} km/h</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Cars Showcase (Seeded Inventory) */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold font-display text-white flex items-center space-x-3">
          <span>🚗 Seed Inventory Highlights</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-400 font-semibold uppercase tracking-wider font-mono">
            ChromaDB Sync
          </span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCars.map((car, idx) => (
            <div key={idx} className="glass-panel hover:bg-cyber-cardHover rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-purple-500/50 group transition-all duration-300">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{car.brand}</span>
                <h3 className="text-lg font-bold font-display text-white group-hover:text-purple-400 transition-colors">
                  {car.car_name}
                </h3>
              </div>
              
              <div className="space-y-2 pt-2 border-t border-slate-800/60 text-xs font-sans text-slate-400">
                <div className="flex justify-between"><span>Est Price:</span><span className="text-slate-200 font-semibold">{car.price_raw}</span></div>
                <div className="flex justify-between"><span>Fuel Type:</span><span className="text-slate-200">{car.fuel_type}</span></div>
                <div className="flex justify-between"><span>Output (HP):</span><span className="text-slate-200">{car.horsepower} HP</span></div>
                <div className="flex justify-between"><span>Max Speed:</span><span className="text-slate-200">{car.top_speed} km/h</span></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The RAG Architecture Diagram */}
      <section className="glass-panel rounded-3xl border border-slate-800/80 p-8 space-y-6">
        <h2 className="text-xl font-bold font-display text-white">⚙️ Technical Execution Architecture</h2>
        <p className="text-xs font-sans text-slate-400 max-w-2xl">
          Gearbox AI orchestrates vector databases and fallbacks in a seamless mathematical sequence:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-4 text-center font-mono text-xs">
          <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/50 flex flex-col justify-center space-y-2">
            <span className="text-lg">💬</span>
            <span className="font-bold text-white uppercase tracking-wider text-[10px]">1. Query Input</span>
            <p className="text-[9px] text-slate-500 font-sans">User submits conversational automotive questions.</p>
          </div>
          <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-800/30 flex flex-col justify-center space-y-2">
            <span className="text-lg text-cyan-400">🧬</span>
            <span className="font-bold text-cyan-400 uppercase tracking-wider text-[10px]">2. ChromaDB Search</span>
            <p className="text-[9px] text-slate-500 font-sans">Generates query embedding & hits persistent collections.</p>
          </div>
          <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-800/30 flex flex-col justify-center space-y-2 relative">
            <span className="text-lg text-purple-400">⚠️</span>
            <span className="font-bold text-purple-400 uppercase tracking-wider text-[10px]">3. Confidence Gate</span>
            <p className="text-[9px] text-slate-500 font-sans">Threshold check. If score &lt; 0.65, fallbacks activate.</p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/30 flex flex-col justify-center space-y-2">
            <span className="text-lg text-emerald-400">🌐</span>
            <span className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">4. Merge Fallbacks</span>
            <p className="text-[9px] text-slate-500 font-sans">Scrapes DuckDuckGo Lite & queries premium automotive APIs.</p>
          </div>
          <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex flex-col justify-center space-y-2">
            <span className="text-lg">🤖</span>
            <span className="font-bold text-white uppercase tracking-wider text-[10px]">5. Prompt Synthesis</span>
            <p className="text-[9px] text-slate-500 font-sans">LLMs (Gemini/Ollama) write fully cited, grounded reviews.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
