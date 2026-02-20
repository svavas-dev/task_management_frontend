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
      },

      /* --------------------
       🅰️ Typography
      -------------------- */
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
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
