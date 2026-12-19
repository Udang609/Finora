/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        finora: {
          primary: '#2563EB',
          primaryDark: '#1D4ED8',
          primaryLight: '#3B82F6',
          darkBlue: '#142C53',
          darkBlueHover: '#0F2242',
          lightBlue: '#EFF6FF',
          green: '#16A34A',
          greenLight: '#DCFCE7',
          red: '#DC2626',
          redLight: '#FEE2E2',
          orange: '#F59E0B',
          orangeLight: '#FEF3C7',
          purple: '#9333EA',
          purpleLight: '#F3F0FF',
          cyan: '#06B6D4',
          pink: '#EC4899',
          lime: '#84CC16',
          bg: '#F5F7FC',
          bgSecondary: '#FFFFFF',
          bgTeritary: '#F1F5F9',
          textPrimary: '#172554',
          textSecondary: '#64748B',
          textMuted: '#94A3B8',
          border: '#E2E8F0',
          borderStrong: '#CBD5E1',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(20, 44, 83, 0.06), 0 2px 6px -1px rgba(20, 44, 83, 0.04)',
        'soft-lg': '0 10px 25px -3px rgba(20, 44, 83, 0.08), 0 4px 10px -2px rgba(20, 44, 83, 0.05)',
        'soft-dark': '0 4px 20px -2px rgba(0, 0, 0, 0.3), 0 2px 6px -1px rgba(0, 0, 0, 0.2)',
      },
      borderRadius: {
        'card': '14px',
        'btn': '10px',
      }
    },
  },
  plugins: [],
}