/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      keyframes: {
        subtleAlert: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "10%": { opacity: "1", transform: "scale(1)" },
          "90%": { opacity: "1", transform: "scale(1)" },
          "100%": { opacity: "0", transform: "scale(0.95)" },
        },
      },
      animation: {
        subtleAlert: "subtleAlert 60s ease-in-out infinite 10s",
      },
    },
  },
  plugins: [require("@tailwindcss/line-clamp")],
};
