/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        forest: {
          50:  '#f0f7f1',
          100: '#d9eedd',
          200: '#b3dcbb',
          300: '#7ec391',
          400: '#4da668',
          500: '#2d8a4e',
          600: '#1e6e3c',
          700: '#175730',
          800: '#144528',
          900: '#0f3320',
          950: '#071a10',
        },
        earth: {
          50:  '#fdf8ef',
          100: '#faefd8',
          200: '#f4dcb0',
          300: '#ecc27f',
          400: '#e3a24c',
          500: '#d4853a',
          600: '#c06a2a',
          700: '#9e5124',
          800: '#804224',
          900: '#693820',
          950: '#3a1b0e',
        },
        sage: {
          50:  '#f5f8f3',
          100: '#e8f0e3',
          200: '#d0e1c8',
          300: '#adc9a2',
          400: '#84aa77',
          500: '#618d55',
          600: '#4c7141',
          700: '#3d5b36',
          800: '#33492d',
          900: '#2b3d27',
        },
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.5s ease-out',
        'fade-in': 'fadeIn 0.6s ease-out',
        'grow-bar': 'growBar 1.2s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        growBar: {
          '0%': { transform: 'scaleX(0)', transformOrigin: 'left' },
          '100%': { transform: 'scaleX(1)', transformOrigin: 'left' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'farm-hero': "linear-gradient(135deg, #0f3320 0%, #175730 40%, #1e6e3c 70%, #2d8a4e 100%)",
      },
    },
  },
  plugins: [],
}
