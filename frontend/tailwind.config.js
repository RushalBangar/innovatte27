/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(8, 15, 35, 0.36)',
        'glass-sm': '0 4px 16px 0 rgba(8, 15, 35, 0.25)',
        glow: '0 0 28px -4px rgba(56, 189, 248, 0.45)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'blob-slow': 'blob 14s infinite ease-in-out',
        'pulse-soft': 'pulseSoft 2.4s infinite ease-in-out',
      },
      keyframes: {
        blob: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(24px, -18px) scale(1.06)' },
          '66%': { transform: 'translate(-18px, 16px) scale(0.95)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.65, transform: 'scale(1.08)' },
        },
      },
    },
  },
  plugins: [],
}
