import React, { useState } from "react";
import { useCompare } from "../hooks/useCompare";
import ScoringGauge from "../components/ScoringGauge";

export default function CompareCars({ embeddingModel, llmModel }) {
  const [carA, setCarA] = useState("");
  const [carB, setCarB] = useState("");
  const { comparisonData, loading, error, performComparison, resetComparison } = useCompare();

  const handleCompare = (e) => {
    e.preventDefault();
    if (!carA.trim() || !carB.trim()) return;
    performComparison(carA, carB, embeddingModel, llmModel);
  };

  return (
    <div className="space-y-8">
      {/* Search inputs */}
      <section className="glass-panel p-6 rounded-2xl border border-slate-800/80">
        <h2 className="text-sm font-bold font-display text-white uppercase tracking-widest mb-4">
          ⚔️ Side-by-Side Specifications Comparison
        </h2>
        
        <form onSubmit={handleCompare} className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end">
          <div className="md:col-span-3 space-y-2">
            <label className="text-xs font-semibold text-slate-400">First Vehicle Name</label>
            <input
              type="text"
              value={carA}
              onChange={(e) => setCarA(e.target.value)}
              placeholder="e.g. BMW M4"
              className="w-full bg-[#080c14] border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 transition-all font-sans"
            />
          </div>
          
          <div className="md:col-span-1 text-center font-bold text-slate-500 pb-3 text-xs uppercase tracking-wider">
            VS
          </div>
          
          <div className="md:col-span-3 space-y-2">
            <label className="text-xs font-semibold text-slate-400">Second Vehicle Name</label>
            <input
              type="text"
              value={carB}
              onChange={(e) => setCarB(e.target.value)}
              placeholder="e.g. Audi RS5"
              className="w-full bg-[#080c14] border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 transition-all font-sans"
            />
          </div>
          
          <div className="md:col-span-7 pt-4 flex justify-end space-x-3">
            {comparisonData && (
              <button
                type="button"
                onClick={resetComparison}
                className="bg-slate-900/50 hover:bg-slate-800 text-slate-400 border border-slate-800 hover:border-slate-700 px-6 py-3 rounded-xl transition-all duration-300 text-xs font-bold uppercase tracking-wider"
              >
                Reset
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !carA.trim() || !carB.trim()}
              className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold px-8 py-3 rounded-xl shadow-cyan-glow hover:scale-[1.02] transition-all text-xs uppercase tracking-wider disabled:opacity-50"
            >
              {loading ? "Analyzing..." : "Compare Specifications"}
            </button>
          </div>
        </form>
        
        {error && (
          <div className="mt-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-sans">
            {error}
          </div>
        )}
      </section>

      {/* Comparison Grid Results */}
      {comparisonData && (
        <div className="space-y-8 animate-cyber-pulse/5">
          
          {/* Circular Metrics Comparison (Side-by-side Gauges) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Car A Ratings */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                {comparisonData.car_a.metadata.brand}
              </span>
              <h3 className="text-xl font-bold font-display text-cyan-400">
                {comparisonData.car_a.metadata.car_name}
              </h3>
              
              <div className="grid grid-cols-3 gap-4 pt-2">
                <ScoringGauge value={comparisonData.car_a.scores.performance} label="Performance" type="cyan" />
                <ScoringGauge value={comparisonData.car_a.scores.comfort} label="Ride Comfort" type="emerald" />
                <ScoringGauge value={comparisonData.car_a.scores.luxury} label="Luxury Score" type="purple" />
                <ScoringGauge value={comparisonData.car_a.scores.budget} label="Budget Value" type="yellow" />
                <ScoringGauge value={comparisonData.car_a.scores.mileage} label="Mileage Economy" type="cyan" />
                <ScoringGauge value={comparisonData.car_a.scores.family} label="Family Friend" type="pink" />
              </div>
            </div>

            {/* Car B Ratings */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                {comparisonData.car_b.metadata.brand}
              </span>
              <h3 className="text-xl font-bold font-display text-purple-400">
                {comparisonData.car_b.metadata.car_name}
              </h3>
              
              <div className="grid grid-cols-3 gap-4 pt-2">
                <ScoringGauge value={comparisonData.car_b.scores.performance} label="Performance" type="cyan" />
                <ScoringGauge value={comparisonData.car_b.scores.comfort} label="Ride Comfort" type="emerald" />
                <ScoringGauge value={comparisonData.car_b.scores.luxury} label="Luxury Score" type="purple" />
                <ScoringGauge value={comparisonData.car_b.scores.budget} label="Budget Value" type="yellow" />
                <ScoringGauge value={comparisonData.car_b.scores.mileage} label="Mileage Economy" type="cyan" />
                <ScoringGauge value={comparisonData.car_b.scores.family} label="Family Friend" type="pink" />
              </div>
            </div>
          </section>

          {/* AI Winner and Verdict Banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-purple-500/10 via-emerald-600/5 to-transparent border border-slate-800/80 p-8 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-800/60 pb-4">
              <div>
                <h2 className="text-2xl font-black font-display text-white">🏆 AI Comparative Winner</h2>
                <p className="text-xs text-slate-400 mt-1">Grounded specifications comparison and expert verdict</p>
              </div>
              <div className="mt-3 sm:mt-0 inline-flex px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-bold tracking-wide uppercase shadow-green-glow/5">
                Winner: {comparisonData.ai_analysis.winner}
              </div>
            </div>
            
            <p className="text-slate-300 text-sm leading-relaxed font-sans pt-2">
              {comparisonData.ai_analysis.verdict}
            </p>

            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900/60 text-xs font-sans text-slate-400 leading-relaxed">
              <span className="font-bold text-white uppercase block tracking-wider mb-1 text-[10px] text-cyan-400">Winning Rationale:</span>
              {comparisonData.ai_analysis.winner_reason}
            </div>
          </section>

          {/* Side-by-Side Specification Table Grid */}
          <section className="glass-panel rounded-3xl border border-slate-800/80 overflow-hidden">
            <div className="p-6 border-b border-slate-800/80 bg-slate-900/10">
              <h2 className="text-lg font-bold font-display text-white">📋 Side-by-Side Specifications Table</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs">
                <thead>
                  <tr className="bg-slate-900/40 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="p-4 pl-6">Specification Attribute</th>
                    <th className="p-4 text-cyan-400">{comparisonData.car_a.metadata.car_name}</th>
                    <th className="p-4 text-purple-400">{comparisonData.car_b.metadata.car_name}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {Object.keys(comparisonData.spec_comparison).map((attr) => (
                    <tr key={attr} className="hover:bg-slate-900/20 transition-colors">
                      <td className="p-4 pl-6 font-semibold text-slate-400">{attr}</td>
                      <td className="p-4">{comparisonData.spec_comparison[attr].car_a}</td>
                      <td className="p-4">{comparisonData.spec_comparison[attr].car_b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Side-by-side Pros and Cons */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Pros and cons A */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
              <h4 className="font-bold font-display text-cyan-400 border-b border-slate-800 pb-2 text-sm uppercase tracking-wider">
                {comparisonData.car_a.metadata.car_name} Strengths & Limits
              </h4>
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <span className="font-bold text-emerald-400 uppercase tracking-widest text-[9px] block">PROS:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    {comparisonData.ai_analysis.car_a_pros.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
                <div className="space-y-1 pt-2">
                  <span className="font-bold text-rose-400 uppercase tracking-widest text-[9px] block">CONS:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    {comparisonData.ai_analysis.car_a_cons.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              </div>
            </div>

            {/* Pros and cons B */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-4">
              <h4 className="font-bold font-display text-purple-400 border-b border-slate-800 pb-2 text-sm uppercase tracking-wider">
                {comparisonData.car_b.metadata.car_name} Strengths & Limits
              </h4>
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <span className="font-bold text-emerald-400 uppercase tracking-widest text-[9px] block">PROS:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    {comparisonData.ai_analysis.car_b_pros.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
                <div className="space-y-1 pt-2">
                  <span className="font-bold text-rose-400 uppercase tracking-widest text-[9px] block">CONS:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    {comparisonData.ai_analysis.car_b_cons.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </section>

        </div>
      )}
    </div>
  );
}
