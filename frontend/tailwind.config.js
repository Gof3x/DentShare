/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        dentPrimary: "#4A90E2",
        dentSecondary: "#2ECC71",
        dentHighlight: "#F39C12",
        dentBg: "#F5F7FA",
        dentText: "#2C3E50",
        dentGray: "#ECF0F1",
      },
    },
  },
  plugins: [],
}

