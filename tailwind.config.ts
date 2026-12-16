import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#07070a",
          900: "#0c0d12",
          800: "#12141c",
          700: "#1a1d28",
          600: "#242836",
        },
        gold: {
          500: "#c8a24a",
          400: "#d9b95f",
          300: "#e8cf8a",
        },
        ember: {
          500: "#c0392b",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        bench: "0 0 0 1px rgba(200,162,74,0.18), 0 24px 60px -24px rgba(0,0,0,0.8)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseGold: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(200,162,74,0.35)" },
          "50%": { boxShadow: "0 0 0 10px rgba(200,162,74,0)" },
        },
      },
      animation: {
        rise: "rise 0.5s ease-out both",
        pulseGold: "pulseGold 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
