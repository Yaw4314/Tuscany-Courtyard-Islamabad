/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'tc-cream': '#f7f3ed',
        'tc-linen': '#ede8e0',
        'tc-terracotta': '#8b3a1e',
        'tc-amber': '#c4873b',
        'tc-espresso': '#2c1a0e',
        'tc-olive': '#4a6741',
        'tc-stone': '#9c8a76',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Lato', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
