import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
      extend: {
        colors: {
          background: "#020617", // Slate 950
          glass: "rgba(30, 41, 59, 0.7)", // Slate 800 with transparency
          primary: {
            light: "#60a5fa",
            DEFAULT: "#3b82f6",
            dark: "#2563eb",
          },
          accent: "#a855f7", // Purple 500
        },
        boxShadow: {
          '3d-sm': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.1), inset 0 2px 4px 0 rgba(255, 255, 255, 0.05)',
          '3d-md': '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.1), inset 0 2px 4px 0 rgba(255, 255, 255, 0.05)',
          '3d-lg': '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.1), inset 0 2px 4px 0 rgba(255, 255, 255, 0.05)',
        },
        backdropBlur: {
          xs: "2px",
        },
        animation: {
          "fade-in": "fadeIn 0.5s ease-out",
          "slide-up": "slideUp 0.6s ease-out",
          "float": "float 3s ease-in-out infinite",
        },
        keyframes: {
          fadeIn: {
            "0%": { opacity: "0" },
            "100%": { opacity: "1" },
          },
          slideUp: {
            "0%": { transform: "translateY(20px)", opacity: "0" },
            "100%": { transform: "translateY(0)", opacity: "1" },
          },
          float: {
            "0%, 100%": { transform: "translateY(0)" },
            "50%": { transform: "translateY(-10px)" },
          },
        },
      },
  },
  plugins: []
};

export default config;
