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
        "swiggy-orange": "#FC8019",
        "swiggy-orange-hover": "#E56F0C",
        "swiggy-orange-soft": "#FFF1E6",
        "dineout-violet": "#6C47FF",
        "dineout-violet-hover": "#5835E8",
        "dineout-violet-soft": "#F1EDFF",
        "savings-green": "#1BA672",
        "savings-green-soft": "#E8F8F1",
        "deep-slate": "#1B1E24",
        "muted-slate": "#535665",
        "warm-cream": "#FFF7F2",
        "border-subtle": "#ECE7E2",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 12px -2px rgba(27, 30, 36, 0.06), 0 1px 3px 0 rgba(27, 30, 36, 0.04)",
        "card-hover": "0 14px 32px -8px rgba(27, 30, 36, 0.12), 0 4px 10px -2px rgba(27, 30, 36, 0.05)",
        swiggy: "0 10px 26px -6px rgba(252, 128, 25, 0.36)",
        dineout: "0 10px 26px -6px rgba(108, 71, 255, 0.34)",
        drawer: "-8px 0 36px -6px rgba(27, 30, 36, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
