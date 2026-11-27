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
        primary: {
          DEFAULT: "#0047BA", // skill.jobs Royal Blue
          dark: "#003080",
          light: "#00A3E8", // skill.jobs Cyan/Sky Blue
        },
        secondary: {
          DEFAULT: "#00A3E8", // skill.jobs Sky Blue
          light: "#38bdf8",
          dark: "#0284c7",
        },
        accent: {
          DEFAULT: "#EE2726", // skill.jobs Vibrant Red Arrow/Dot
          warm: "#dc2626",
          yellow: "#f59e0b",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-slight": "bounce 2s infinite",
      },
    },
  },
  plugins: [],
};
export default config;
