/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
          DEFAULT: '#166534',
        },
        secondary: {
          DEFAULT: '#22C55E',
          hover: '#16a34a',
        },
        farm: {
          bg: '#F8FAF5',
          card: '#FFFFFF',
          dark: '#17231B',
          muted: '#526658',
          border: '#E2E8DE',
          accent: '#EAB308',
          accentLight: '#FEF9C3',
          accentDark: '#854D0E',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'farm-sm': '0 1px 3px rgba(23, 35, 27, 0.05), 0 1px 2px rgba(23, 35, 27, 0.03)',
        'farm-md': '0 4px 12px rgba(23, 35, 27, 0.06), 0 1px 3px rgba(23, 35, 27, 0.04)',
        'farm-lg': '0 10px 25px -5px rgba(23, 35, 27, 0.08), 0 8px 10px -6px rgba(23, 35, 27, 0.03)',
      }
    },
  },
  plugins: [],
}
