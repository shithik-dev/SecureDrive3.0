/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'sd-primary': '#6366f1',
        'sd-secondary': '#0ea5e9',
        'sd-dark': '#0f172a',
      },
    },
  },
  plugins: [],
};

