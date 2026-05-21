import React from "react";

export default function ScoringGauge({ value = 5.0, label = "Score", type = "cyan" }) {
  // Clamp value between 1 and 10
  const score = Math.max(1.0, Math.min(10.0, parseFloat(value)));
  
  // Circle parameters for circular progress ring
  const radius = 36;
  const strokeWidth = 5;
  const circumference = 2 * Math.PI * radius;
  
  // Stroke offset calculation: 10 represents 100% full circle, 0 is empty
  const strokeDashoffset = circumference - (score / 10) * circumference;

  // Custom colors and gradients mapping based on type
  const themes = {
    cyan: {
      gradientId: "grad-cyan",
      startColor: "#06b6d4", // Electric Cyan
      endColor: "#3b82f6",   // Royal Blue
      textColor: "text-cyan-400",
      bgGlow: "shadow-cyan-glow/10"
    },
    purple: {
      gradientId: "grad-purple",
      startColor: "#a855f7", // Cyber Violet
      endColor: "#ec4899",   // Hot Pink
      textColor: "text-purple-400",
      bgGlow: "shadow-purple-glow/10"
    },
    emerald: {
      gradientId: "grad-emerald",
      startColor: "#10b981", // Neon Emerald
      endColor: "#06b6d4",   // Cyan
      textColor: "text-emerald-400",
      bgGlow: "shadow-green-glow/10"
    },
    yellow: {
      gradientId: "grad-yellow",
      startColor: "#eab308", // Vivid Gold
      endColor: "#f97316",   // Neon Orange
      textColor: "text-yellow-500",
      bgGlow: "shadow-yellow-glow/10"
    },
    pink: {
      gradientId: "grad-pink",
      startColor: "#f43f5e", // Rose Pink
      endColor: "#a855f7",   // Cyber Violet
      textColor: "text-pink-500",
      bgGlow: "shadow-pink-glow/10"
    }
  };

  const activeTheme = themes[type] || themes.cyan;

  return (
    <div className="flex flex-col items-center p-3 rounded-xl bg-slate-900/30 border border-slate-800/40 backdrop-blur-sm justify-center text-center">
      <div className="relative h-20 w-20 flex items-center justify-center">
        {/* SVG Progress Ring */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
          <defs>
            <linearGradient id={activeTheme.gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={activeTheme.startColor} />
              <stop offset="100%" stopColor={activeTheme.endColor} />
            </linearGradient>
          </defs>
          
          {/* Background Track Circle */}
          <circle
            cx="40"
            cy="40"
            r={radius}
            className="stroke-slate-800"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          
          {/* Animated Indicator Circle */}
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke={`url(#${activeTheme.gradientId})`}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        
        {/* Centered Rating Text */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-lg font-bold font-display leading-none ${activeTheme.textColor}`}>
            {score.toFixed(1)}
          </span>
          <span className="text-[8px] text-slate-500 font-semibold tracking-wider uppercase mt-0.5">
            / 10
          </span>
        </div>
      </div>
      
      {/* Metric Label */}
      <span className="text-xs font-semibold text-slate-400 mt-2 font-sans tracking-wide">
        {label}
      </span>
    </div>
  );
}
