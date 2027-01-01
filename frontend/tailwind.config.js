/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-body)', 'Arial Narrow', 'sans-serif'],
        ethnocentric: ['Ethnocentric', 'var(--font-xirod)', 'var(--font-body)', 'sans-serif'],
        xirod: ['var(--font-xirod)', 'Xirod', 'Ethnocentric', 'var(--font-body)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        cv: {
          black:   '#0B0D09',
          surface: '#12150F',
          card:    '#1B1F14',
          border:  '#353B27',
          muted:   '#4B5237',
          text:    '#F3F0E3',
          sub:     '#B4B69D',
          accent:  '#B6CE3A',
          accentL: '#D7E86A',
          green:   '#7BB347',
          amber:   '#D2A33B',
          red:     '#E4664F',
          cyan:    '#7FA68A',
        }
      },
      animation: {
        'scan': 'scan 2s linear infinite',
        'pulse-ring': 'pulseRing 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.5s ease forwards',
        'count-up': 'countUp 0.3s ease forwards',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        pulseRing: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.8' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(182, 206, 58, 0.24)' },
          '100%': { boxShadow: '0 0 40px rgba(182, 206, 58, 0.55)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        countUp: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
