/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        toss: {
          blue: '#3182f6',
          gray: {
            100: '#f2f4f6',
            200: '#e5e8eb',
            300: '#d1d6db',
            400: '#b0b8c1',
            500: '#8b95a1',
            600: '#6b7684',
            700: '#4e5968',
            800: '#333d4b',
            900: '#191f28',
          }
        }
      }
    },
  },
  plugins: [],
}
