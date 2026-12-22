/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0a0d24',
          900: '#12183d',
          850: '#18204d',
          800: '#1f2961',
          700: '#2b387d',
        },
        brawl: {
          yellow: '#ffd000',
          gold: '#ffb300',
          blue: '#1c8cff',
          cyan: '#00d4ff',
          purple: '#8e2de2',
          pink: '#ff2e93',
          red: '#ff3b3b',
          green: '#2ee64d',
        },
      },
      fontFamily: {
        display: ['Lilita One', 'Fredoka', 'cursive'],
        heading: ['Fredoka', 'Nunito', 'sans-serif'],
        sans: ['Nunito', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
