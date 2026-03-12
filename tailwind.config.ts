import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "neon-cyan": "#00f0ff",
        "neon-magenta": "#ff00aa",
        "neon-purple": "#b000ff",
        "dark-bg": "#0a0a1a",
        "dark-card": "#12122a",
      },
      boxShadow: {
        "neon-cyan": "0 0 10px #00f0ff, 0 0 40px #00f0ff33",
        "neon-magenta": "0 0 10px #ff00aa, 0 0 40px #ff00aa33",
        "neon-purple": "0 0 10px #b000ff, 0 0 40px #b000ff33",
      },
      animation: {
        "pulse-neon": "pulse-neon 2s ease-in-out infinite",
        "fade-in": "fade-in 0.3s ease-out",
      },
      keyframes: {
        "pulse-neon": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
