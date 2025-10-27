/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./public/index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#6C63FF",
          dark: "#4A43BA",
          light: "#8F88FF",
        },
        charcoal: "#1F2933",
        blush: "#F8E9F4",
        sand: "#F5F5F5",
      },
      fontFamily: {
        sans: ["'Inter'", "ui-sans-serif", "system-ui"],
        display: ["'Poppins'", "ui-sans-serif", "system-ui"],
      },
      boxShadow: {
        soft: "0 10px 40px rgba(28, 39, 64, 0.12)",
      },
      backgroundImage: {
        "gradient-radial":
          "radial-gradient(circle at 20% 20%, rgba(140, 124, 255, 0.45), transparent 65%)",
      },
    },
  },
  plugins: [require("@tailwindcss/forms"), require("@tailwindcss/typography")],
};
