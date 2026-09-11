import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",

  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      colors: {
        primary: "#FF8C00",
        secondary: "#ECE11D",
      },
      fontFamily: {
        mono: ["Fira Code", "monospace"],
      },
    },
  },

  plugins: [],
};

export default config;