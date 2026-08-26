import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        kenya: {
          black: "#000000",
          red: "#BB0000",
          green: "#006600",
        },
      },
      keyframes: {
        fillBar: {
          "0%": { width: "0%" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
