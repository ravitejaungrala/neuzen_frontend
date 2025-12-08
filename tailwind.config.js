/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // you already have .dark variables
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  safelist: [
    // ensure these token-based classes are generated even if purge misses them
    'border-border',
    'bg-background',
    'text-foreground',
    'bg-surface',
    'text-muted',
    'outline-ring',
  ],
   theme: {
    extend: {
      animation: {
        'gradient': 'gradient 3s ease infinite',
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'scan': 'scan 2s linear infinite',
        'dash': 'dash 20s linear infinite',
        'draw': 'draw 5s ease-in-out infinite',
        'blob': 'blob 7s infinite',
        'spin-slow': 'spin 3s linear infinite',
        'bounce-slow': 'bounce 2s infinite',
        'ping-slow': 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      keyframes: {
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: 0.5 },
          '50%': { opacity: 1 },
        },
        scan: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        dash: {
          'to': { strokeDashoffset: 1000 },
        },
        draw: {
          'to': { strokeDashoffset: 0 },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
        }
      },
      backgroundSize: {
        '200': '200%',
      }
    },
  },
  plugins: [],
};