import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        peat: {
          bg: "#0a0d0f",
          surface: "#111518",
          card: "#141a1e",
          border: "#1e2a30",
          emerald: "#10b981",
          cyan: "#06b6d4",
          red: "#ef4444",
          amber: "#f59e0b"
        }
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"]
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem"
      },
      boxShadow: {
        glow: "0 0 28px rgba(16, 185, 129, 0.14)"
      }
    }
  },
  plugins: [animate]
};

export default config;
