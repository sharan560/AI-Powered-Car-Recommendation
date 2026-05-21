import React, { useState } from "react";
import { useAnalytics } from "../hooks/useAnalytics";

export default function AnalyticsDashboard({ embeddingModel }) {
  const { metrics, loading, error } = useAnalytics(embeddingModel);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 space-x-3">
        <span className="text-sm font-sans text-slate-400">Loading catalog stats...</span>
        <span className="animate-spin text-xl">⏳</span>
      </div>
    );
  }

  // ---------------------------------------------------------
  // SVG Bar Chart Calculations (Average Price by Fuel Type)
  // ---------------------------------------------------------
  const barChartWidth = 500;
  const barChartHeight = 220;
  const padding = 40;
  const maxPriceVal = Math.max(...metrics.fuelPricing.map(d => d.avgPrice), 100);
  
  // ---------------------------------------------------------
  // SVG Scatter Plot Calculations (Horsepower vs Price)
  // ---------------------------------------------------------
  const scatterWidth = 500;
  const scatterHeight = 220;
  const scatterPadding = 45;
  const maxHP = Math.max(...metrics.scatterPoints.map(d => d.x), 500);
  const maxPrice = Math.max(...metrics.scatterPoints.map(d => d.y), 200);

  return (
    <div className="space-y-10">
      
      {/* 4-Metric Grid Top panel */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 hover:border-cyan-500/30 transition-colors shadow-cyan-glow/5 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xl flex items-center justify-center">💰</div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Average Price</span>
            <span className="text-2xl font-black font-display text-white">{metrics.avgPrice} Lakhs</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 hover:border-purple-500/30 transition-colors shadow-purple-glow/5 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xl flex items-center justify-center">⚡</div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Average Output</span>
            <span className="text-2xl font-black font-display text-white">{metrics.avgHp} HP</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 hover:border-green-500/30 transition-colors shadow-green-glow/5 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xl flex items-center justify-center">🔋</div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Electric Ratio</span>
            <span className="text-2xl font-black font-display text-white">{metrics.electricRatio}% EV</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 hover:border-pink-500/30 transition-colors shadow-pink-glow/5 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 text-xl flex items-center justify-center">🏁</div>
          <div className="space-y-0.5 flex-1 min-w-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block truncate">Performance Peak</span>
            <span className="text-sm font-bold font-display text-white truncate block">{metrics.highestPerformance}</span>
          </div>
        </div>
      </section>

      {/* SVG Graphics grids */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Graph 1: Dynamic SVG Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
          <div className="border-b border-slate-800/60 pb-3 mb-4">
            <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider">💰 Average Pricing by Fuel Type</h3>
            <p className="text-[10px] text-slate-500">Programmatic pricing trends scaled in Lakhs</p>
          </div>
          
          <div className="w-full flex justify-center py-2 bg-slate-950/20 rounded-xl border border-slate-900">
            <svg viewBox={`0 0 ${barChartWidth} ${barChartHeight}`} className="w-full max-h-56 font-mono text-[9px] text-slate-500">
              {/* Grid Horizontal Guide Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = padding + ratio * (barChartHeight - 2 * padding);
                const val = Math.round(maxPriceVal * (1 - ratio));
                return (
                  <g key={i}>
                    <line x1={padding} y1={y} x2={barChartWidth - padding} y2={y} stroke="rgba(51,65,85,0.15)" strokeWidth="1" />
                    <text x={padding - 10} y={y + 3} textAnchor="end" fill="rgba(148,163,184,0.7)">{val}L</text>
                  </g>
                );
              })}
              
              {/* Plot Bars */}
              {metrics.fuelPricing.map((item, idx) => {
                const barSpacing = (barChartWidth - 2 * padding) / metrics.fuelPricing.length;
                const barWidth = 35;
                const x = padding + idx * barSpacing + (barSpacing - barWidth) / 2;
                
                const plotHeight = barChartHeight - 2 * padding;
                const barHeight = item.avgPrice > 0 ? (item.avgPrice / maxPriceVal) * plotHeight : 4;
                const y = barChartHeight - padding - barHeight;

                // Color mappings
                const gradients = ["url(#barGrad1)", "url(#barGrad2)", "url(#barGrad3)", "url(#barGrad4)"];
                const gradId = `barGrad${idx}`;
                const colors = [
                  { s: "#06b6d4", e: "#3b82f6" }, // Petrol: Cyan
                  { s: "#a855f7", e: "#ec4899" }, // Diesel: Purple
                  { s: "#eab308", e: "#f97316" }, // Hybrid: Gold
                  { s: "#10b981", e: "#06b6d4" }  // Electric: Emerald
                ];

                return (
                  <g key={idx} className="group cursor-pointer">
                    <defs>
                      <linearGradient id={gradId} x1="0%" y1="100%" x2="0%" y2="0%">
                        <stop offset="0%" stopColor={colors[idx].s} />
                        <stop offset="100%" stopColor={colors[idx].e} />
                      </linearGradient>
                    </defs>
                    
                    {/* Glowing background bar on hover */}
                    <rect
                      x={x - 2}
                      y={y - 2}
                      width={barWidth + 4}
                      height={barHeight + 2}
                      fill="rgba(6, 182, 212, 0.05)"
                      rx="6"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    />

                    {/* Core Data Bar */}
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      fill={`url(#${gradId})`}
                      rx="4"
                      className="transition-all duration-500 ease-out"
                    />
                    
                    {/* Hover text indicator */}
                    <text
                      x={x + barWidth / 2}
                      y={y - 8}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontWeight="bold"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {item.avgPrice}L
                    </text>
                    
                    {/* X axis labels */}
                    <text
                      x={x + barWidth / 2}
                      y={barChartHeight - padding + 18}
                      textAnchor="middle"
                      fill="rgba(148,163,184,0.9)"
                      fontWeight="bold"
                    >
                      {item.fuel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Graph 2: SVG Interactive Scatter Plot (HP vs Price) */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between relative">
          <div className="border-b border-slate-800/60 pb-3 mb-4">
            <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider">🎯 Athletic Metrics: Horsepower vs Price</h3>
            <p className="text-[10px] text-slate-500 font-sans">Hover coordinates to see catalog details</p>
          </div>
          
          <div className="w-full flex justify-center py-2 bg-slate-950/20 rounded-xl border border-slate-900 relative">
            <svg viewBox={`0 0 ${scatterWidth} ${scatterHeight}`} className="w-full max-h-56 font-mono text-[8px] text-slate-500">
              {/* Grid Guide Lines (Horizontal Price) */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = scatterPadding + ratio * (scatterHeight - 2 * scatterPadding);
                const val = Math.round(maxPrice * (1 - ratio));
                return (
                  <g key={i}>
                    <line x1={scatterPadding} y1={y} x2={scatterWidth - scatterPadding} y2={y} stroke="rgba(51,65,85,0.12)" strokeWidth="1" />
                    <text x={scatterPadding - 8} y={y + 3} textAnchor="end" fill="rgba(148,163,184,0.6)">{val}L</text>
                  </g>
                );
              })}

              {/* Grid Guide Lines (Vertical HP) */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const x = scatterPadding + ratio * (scatterWidth - 2 * scatterPadding);
                const val = Math.round(maxHP * ratio);
                return (
                  <g key={i}>
                    <line x1={x} y1={scatterPadding} x2={x} y2={scatterHeight - scatterPadding} stroke="rgba(51,65,85,0.12)" strokeWidth="1" />
                    <text x={x} y={scatterHeight - scatterPadding + 14} textAnchor="middle" fill="rgba(148,163,184,0.6)">{val}HP</text>
                  </g>
                );
              })}

              {/* Plot Coordinates */}
              {metrics.scatterPoints.map((pt, idx) => {
                const innerWidth = scatterWidth - 2 * scatterPadding;
                const innerHeight = scatterHeight - 2 * scatterPadding;
                
                const cx = scatterPadding + (pt.x / maxHP) * innerWidth;
                const cy = scatterHeight - scatterPadding - (pt.y / maxPrice) * innerHeight;

                const isHovered = hoveredPoint?.label === pt.label;

                return (
                  <g key={idx}>
                    {/* Ring highlight on hover */}
                    {isHovered && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r="9"
                        fill="rgba(6, 182, 212, 0.2)"
                        stroke="rgba(6, 182, 212, 0.6)"
                        strokeWidth="1.5"
                        className="animate-ping"
                      />
                    )}
                    
                    {/* Solid Dot */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 6 : 4}
                      fill={isHovered ? "#a855f7" : "#06b6d4"}
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth="1"
                      className="cursor-pointer transition-all duration-200"
                      onMouseEnter={(e) => {
                        setHoveredPoint(pt);
                        const svgRect = e.target.getBoundingClientRect();
                        setTooltipPos({
                          x: svgRect.left + window.scrollX - 70,
                          y: svgRect.top + window.scrollY - 70
                        });
                      }}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip Box */}
            {hoveredPoint && (
              <div 
                style={{ 
                  left: `${hoveredPoint.x / maxHP * 80 + 5}%`,
                  top: `${100 - (hoveredPoint.y / maxPrice * 60 + 20)}%`
                }}
                className="absolute z-30 p-2.5 rounded-lg bg-slate-900/95 border border-cyan-500/50 text-[10px] text-slate-300 font-sans shadow-cyan-glow flex flex-col space-y-1 pointer-events-none transition-all duration-150"
              >
                <span className="font-bold text-white uppercase tracking-wider text-[9px]">{hoveredPoint.brand}</span>
                <span className="font-semibold text-cyan-400">{hoveredPoint.label}</span>
                <div className="flex space-x-2 text-[9px] text-slate-400">
                  <span>Price: <b className="text-slate-200">{hoveredPoint.y}L</b></span>
                  <span>Power: <b className="text-slate-200">{hoveredPoint.x} HP</b></span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Grid 3: Brand Distribution list */}
      <section className="glass-panel rounded-3xl border border-slate-800/80 overflow-hidden max-w-lg">
        <div className="p-6 border-b border-slate-800/80 bg-slate-900/10">
          <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider">🏭 Inventory Share by Brand</h3>
        </div>
        <div className="p-6 space-y-4">
          {Object.keys(metrics.brandCounts).length > 0 ? (
            Object.keys(metrics.brandCounts).map((brand) => {
              const count = metrics.brandCounts[brand];
              const total = Object.values(metrics.brandCounts).reduce((a, b) => a + b, 0);
              const percentage = Math.round((count / total) * 100);
              
              return (
                <div key={brand} className="space-y-1.5 font-sans">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{brand}</span>
                    <span className="text-cyan-400 font-mono">{count} Cars ({percentage}%)</span>
                  </div>
                  {/* Progress Line Bar */}
                  <div className="w-full h-1.5 rounded-full bg-slate-800/50 overflow-hidden border border-slate-800/30">
                    <div 
                      style={{ width: `${percentage}%` }}
                      className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full transition-all duration-1000"
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-xs text-slate-500 font-sans">No manufacturers currently indexed.</p>
          )}
        </div>
      </section>

    </div>
  );
}
