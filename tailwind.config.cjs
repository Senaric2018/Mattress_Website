/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#7fb8f0',
          400: '#4a94e0',
          500: '#1a5dab',
          600: '#154d90',
          700: '#103d73',
          800: '#0c2d55',
          900: '#081d38',
        },
        accent: {
          400: '#e04048',
          500: '#cc2027',
          600: '#a81a20',
          700: '#85141a',
        },
        navy: {
          800: '#1a2332',
          900: '#0f1923',
          950: '#0a1118',
        }
      }
    }
  },
  plugins: [],
}
