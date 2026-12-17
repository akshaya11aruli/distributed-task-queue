/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0f172a',
        mist: '#f8fafc',
        reef: '#0ea5a4',
        clay: '#ea580c',
      },
      boxShadow: {
        soft: '0 15px 35px -18px rgba(15, 23, 42, 0.35)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        rise: 'rise 450ms ease-out both',
      },
    },
  },
  plugins: [],
}

