/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        claret:      '#7f1734',
        'claret-dark': '#5a1025',
        'claret-light': '#9b2e4f',
        cream:       '#e8d8c5',
        'cream-light': '#f5ede3',
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
