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
        primary: "#3D5A2A",
        "primary-light": "#4d7235",
        secondary: "#B8CC8A",
        cream: "#F5EFE8",
        accent: "#C96B5A",
        "accent-light": "#d98070",
      },
      keyframes: {
        swing: { "0%, 100%": { transform: "rotate(4deg)" }, "50%": { transform: "rotate(-4deg)" } },
      },
      fontFamily: {
        heading: ["var(--font-playfair)", "serif"],
        body: ["var(--font-quicksand)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
