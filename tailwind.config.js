/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Nunito"',
          '"Noto Sans Georgian"',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          teal: '#2D8A7E',
          'teal-dark': '#226E64',
          'teal-light': '#DDF4EE',
          bg: '#F7F6FB',
          amber: '#E5924C',
          crimson: '#DF5A6D',
        },
        pastel: {
          mint: '#DFF5EE',
          peach: '#FFEFE3',
          rose: '#FFE8EE',
          sky: '#E4F1FF',
          lavender: '#F1EAFF',
          cream: '#FFF9E8',
        },
      },
    },
  },
  plugins: [],
};
