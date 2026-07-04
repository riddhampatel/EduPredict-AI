/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f5ff',
          100: '#e9ebff',
          500: '#5b67f1',
          700: '#3f4bc8',
          900: '#1e2368',
        },
      },
    },
  },
  plugins: [],
}
