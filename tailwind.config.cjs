/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  darkMode: 'class', // class-based dark mode support

  theme: {
    extend: {
      /* --------------------
       🎨 Color System
      -------------------- */
      colors: {
        sunrise: '#FF8C42',
        clay: '#E76F51',
        sand: '#E9C46A',
        sage: '#2A9D8F',
        earth: '#264653',
        cream: '#F4F1DE',
        terracotta: '#BC6C25',
        olive: '#606C38',
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        surface: {
          50: 'rgb(var(--surface-100) / 0.05)',
          100: 'rgb(var(--surface-100))',
          200: 'rgb(var(--surface-100) / 0.8)',
          300: 'rgb(var(--surface-100) / 0.6)',
          400: 'rgb(var(--surface-100) / 0.4)',
          500: 'rgb(var(--surface-600))',
          600: 'rgb(var(--surface-600) / 0.8)',
          700: 'rgb(var(--surface-700))',
          800: 'rgb(var(--surface-800))',
          850: 'rgb(var(--surface-800) / 0.9)',
          900: 'rgb(var(--surface-900))',
          950: 'rgb(var(--surface-950))',
        },
        /* Program Management (PBL) Theme Colors */
        pbl: {
          green: {
            light: '#FDF6E9',
            medium: '#C66B3D',
            main: '#8B5A2B',
            dark: '#2C1810',
            hover: '#1A0D07',
          },
          sand: {
            bg: '#FAF7F5',
            light: '#FAF3E5',
            main: '#EEDDCC',
            dark: '#8B5A2B',
            border: '#EEDDCC',
          },
          success: {
            main: '#8B5A2B',
            bg: '#FDF6E9',
          },
          warning: {
            main: '#C66B3D',
            bg: '#FAF3E5',
          },
          danger: {
            main: '#E76F51',
            bg: '#FAF7F5',
          },
          info: {
            main: '#C66B3D',
            bg: '#FDF6E9',
          },
        },
      },

      /* --------------------
       🅰️ Typography
      -------------------- */
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },

      /* --------------------
       ✨ Animations
      -------------------- */
      animation: {
        float: 'float 6s ease-in-out infinite',
        fadeInUp: 'fadeInUp 0.6s ease-out',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        shimmer: 'shimmer 2s infinite',
        slideInRight: 'slideInRight 0.4s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-in-right': 'slideInRightChat 0.3s ease-out',
        'slide-in-left': 'slideInLeftChat 0.3s ease-out',
        'slide-up': 'slideUpChat 0.2s ease-out',
        'pulse-soft': 'pulseSoftChat 2s ease-in-out infinite',
        'bounce-subtle': 'bounceSubtleChat 0.5s ease-out',
      },

      /* --------------------
       🎞️ Keyframes
      -------------------- */
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideInRight: {
          from: { transform: 'translateX(20px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRightChat: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInLeftChat: {
          '0%': { transform: 'translateX(-100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideUpChat: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSoftChat: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        bounceSubtleChat: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
      },

      /* --------------------
       🌫️ Effects
      -------------------- */
      backdropBlur: {
        xs: '2px',
      },
    },
  },

  plugins: [],
}
