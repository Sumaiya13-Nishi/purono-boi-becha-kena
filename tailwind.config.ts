import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f9f4",
          100: "#dcf1e4",
          500: "#1f9d5b",
          600: "#177f49",
          700: "#13653b",
        },
        paper: "#fbf8f1",
      },
      fontFamily: {
        // System stacks: no external font downloads, with good Bangla fallbacks.
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Noto Sans Bengali",
          "Kalpurush",
          "SolaimanLipi",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
