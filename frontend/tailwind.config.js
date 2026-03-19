/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#10231b',
        moss: '#274c3b',
        sand: '#f5f0e8',
        cream: '#fbf7f1',
        ember: '#c86e3b',
        gold: '#e1b649',
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
        display: ['Fraunces', 'serif'],
      },
      boxShadow: {
        editorial: '0 24px 80px -32px rgba(16, 35, 27, 0.35)',
      },
      backgroundImage: {
        grain:
          'radial-gradient(circle at top, rgba(225, 182, 73, 0.18), transparent 28%), radial-gradient(circle at 80% 20%, rgba(200, 110, 59, 0.12), transparent 24%), linear-gradient(180deg, #fbf7f1 0%, #f5f0e8 100%)',
      },
    },
  },
  plugins: [],
}
