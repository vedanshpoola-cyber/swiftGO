import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#121212",
        foreground: "#F7F6FF",
        border: "rgba(255,255,255,0.10)",
        muted: "#AAA8B7",
        accent: "#AFA5FF",
        card: "rgba(38,38,44,0.86)"
      },
      borderRadius: {
        xl: "20px",
        "2xl": "24px",
        "3xl": "28px"
      },
      boxShadow: {
        soft: "0 20px 54px rgba(0,0,0,0.36)",
        glow: "0 0 34px rgba(175,165,255,0.34)"
      }
    }
  },
  plugins: []
};

export default config;
