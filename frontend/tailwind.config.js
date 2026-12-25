/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: '#5A1019',
          dark: '#420A11',
          light: '#7A1A26',
        },
        gold: {
          DEFAULT: '#C59B49',
          light: '#DFC07B',
          dark: '#9E782D',
        },
        cream: {
          DEFAULT: '#FAF7F2',
          soft: '#F4ECE1',
          warm: '#EFE5D6',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
