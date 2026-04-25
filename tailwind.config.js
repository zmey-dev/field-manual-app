/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        calm: {
          50: '#f0f4f1',
          100: '#dce5de',
          200: '#b8ccbc',
          300: '#8fae95',
          400: '#6b9173',
          500: '#4a7354',
          600: '#3a5c43',
          700: '#2d4735',
          800: '#233828',
          900: '#1a2a1e',
        },
        sand: {
          50: '#faf8f5',
          100: '#f2ede6',
          200: '#e5dccf',
          300: '#d4c5b0',
          400: '#c2ad91',
          500: '#b09575',
          600: '#9a7d5e',
          700: '#7d6549',
          800: '#614e39',
          900: '#4a3c2c',
        },
        warmGray: {
          50: '#fafaf9',
          100: '#f5f5f4',
          200: '#e7e5e4',
          300: '#d6d3d1',
          400: '#a8a29e',
          500: '#78716c',
          600: '#57534e',
          700: '#44403c',
          800: '#292524',
          900: '#1c1917',
        },
        accent: {
          sage: '#7c9a82',
          moss: '#5a7d60',
          earth: '#8b7355',
          warmth: '#c4956a',
          sky: '#7ba7bc',
          lavender: '#9b8ec4',
        },
        status: {
          safe: '#7c9a82',
          warning: '#c4956a',
          danger: '#c27a6b',
          info: '#7ba7bc',
        }
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'serif'],
        sans: ['"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        'calm': '12px',
      },
      boxShadow: {
        'calm': '0 2px 8px rgba(0, 0, 0, 0.06)',
        'calm-lg': '0 4px 16px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
};
