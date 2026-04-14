import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        slateboard: {
          50: "#f2f4f7",
          100: "#dce3ea",
          200: "#bfcada",
          300: "#93a6be",
          400: "#6784a4",
          500: "#4b6888",
          600: "#39516d",
          700: "#2f4157",
          800: "#243245",
          900: "#192433",
        },
        wood: {
          50: "#f8f2eb",
          100: "#eddcca",
          200: "#dfc2a0",
          300: "#d0a576",
          400: "#c28a54",
          500: "#a96f3e",
          600: "#845534",
          700: "#67432a",
          800: "#503321",
          900: "#3f281b",
        },
        ivory: {
          50: "#fffdf7",
          100: "#fcf7ea",
          200: "#f6efd8",
          300: "#efe3c1",
          400: "#e8d5a7",
          500: "#debe82",
          600: "#c19f5f",
          700: "#947744",
          800: "#6c572f",
          900: "#4d3f24",
        },
      },
      boxShadow: {
        board: "0 20px 45px -30px rgba(15, 23, 42, 0.65)",
      },
      borderRadius: {
        xl2: "1rem",
      },
      backgroundImage: {
        "grid-ivory":
          "linear-gradient(to right, rgba(203, 169, 126, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(203, 169, 126, 0.07) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-ivory": "32px 32px",
      },
    },
  },
  plugins: [],
};

export default config;