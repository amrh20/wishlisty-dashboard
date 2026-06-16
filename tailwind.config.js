/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand-ish accent for the admin shell. Adjust to taste.
        brand: {
          50: '#eef6ff',
          100: '#d9eaff',
          200: '#bcdaff',
          300: '#8ec3ff',
          400: '#58a3ff',
          500: '#2f82f7',
          600: '#1d65dd',
          700: '#194fb3',
          800: '#1a428f',
          900: '#1b3a72',
        },
      },
    },
  },
  plugins: [],
};
