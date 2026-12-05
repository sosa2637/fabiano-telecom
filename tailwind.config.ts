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
        brand: {
          navy: "#0a192f",
          dark: "#0f172a",
          card: "#1e293b",
          primary: "#1d4ed8",
          secondary: "#2563eb",
          accent: "#ea580c", // Deep vibrant orange
          accentHover: "#c2410c",
          red: "#dc2626",
          whatsapp: "#25D366",
          whatsappHover: "#128C7E",
          momo: "#ffcc00",
          orangeMoney: "#ff6600",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
