/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#070b13",          // Ultimate deep cyber background
          card: "rgba(13, 20, 38, 0.6)", // Glassy card base
          cardHover: "rgba(20, 30, 55, 0.8)",
          border: "rgba(51, 65, 85, 0.35)",  // Soft futuristic border
          accent: "#06b6d4",      // Electric Cyan
          purple: "#a855f7",      // Cyber Violet
          green: "#10b981",       // Neon Emerald
          pink: "#ec4899",        // Hot Pink
          glow: "rgba(6, 182, 212, 0.15)"
        }
      },
      fontFamily: {
        sans: ["Outfit", "Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Outfit", "sans-serif"]
      },
      boxShadow: {
        "cyan-glow": "0 0 15px rgba(6, 182, 212, 0.3)",
        "purple-glow": "0 0 15px rgba(168, 85, 247, 0.3)",
        "green-glow": "0 0 15px rgba(16, 119, 129, 0.3)",
      }
    },
  },
  plugins: [],
}
