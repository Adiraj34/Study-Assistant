/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#F1F3EF",
          card: "#FFFFFF",
        },
        chalk: {
          DEFAULT: "#182420",
          surface: "#20302A",
          border: "#2E4038",
        },
        ink: {
          DEFAULT: "#1D2A24",
          soft: "#4A5750",
          inverted: "#EDEAE0",
        },
        pine: {
          DEFAULT: "#3B6E5C",
          light: "#5C9683",
          dark: "#2A4F41",
        },
        highlight: {
          DEFAULT: "#FFC94D",
          soft: "#FFE3A3",
        },
        wrong: {
          DEFAULT: "#C1443C",
          light: "#E8A8A3",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(29,42,36,0.06), 0 8px 24px rgba(29,42,36,0.08)",
        cardDark: "0 1px 2px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.35)",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        popIn: {
          "0%": { opacity: 0, transform: "scale(0.96)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.35s ease-out",
        popIn: "popIn 0.25s ease-out",
      },
    },
  },
  plugins: [],
};
