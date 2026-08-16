import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Everything is a specific step on a neutral scale — not
        // Tailwind defaults, so it looks intentional
        ink: {
          950: "#08090b",
          900: "#0d0f13",
          800: "#151821",
          700: "#1e2330",
          600: "#2a3040",
          500: "#3a4256",
          400: "#5a6480",
          300: "#8a94b0",
          200: "#b5bcd0",
          100: "#dce0eb",
          50: "#f4f6fb",
        },
        // Single accent — used sparingly for signal
        accent: {
          DEFAULT: "#5eead4",
          dim: "#2dd4bf",
          glow: "rgba(94, 234, 212, 0.15)",
        },
        // Semantic
        danger: "#f87171",
        warn: "#fbbf24",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      fontSize: {
        // Tighter type scale than defaults
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      animation: {
        "fade-in": "fadeIn 200ms ease-out",
        "slide-up": "slideUp 300ms ease-out",
        "pulse-slow": "pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
