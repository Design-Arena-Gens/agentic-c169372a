/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#4F46E5",
          foreground: "#F8F9FF",
          subtle: "#EEF2FF"
        }
      },
      boxShadow: {
        card: "0 20px 45px -20px rgba(15, 23, 42, 0.25)",
        inner: "inset 0 1px 0 rgba(255,255,255,0.08)"
      },
      borderRadius: {
        xl: "1.25rem"
      }
    }
  },
  plugins: []
};
