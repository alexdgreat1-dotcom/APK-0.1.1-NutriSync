/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.tsx",
    "./index.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: '#000000',
        charcoal: '#0A0A0A',
        darkNavy: '#0D141F',
        electricCyan: '#00FFFF',
        neonGreen: '#00FF9F',
        neonRed: '#FF0000',
        neonYellow: '#FFF300',
        neonBlue: '#00F3FF',
        surgicalBlue: '#00E5FF',
        neonPink: '#FF00CC',
        cobalt: '#1B4965',
        sapphire: '#274C77',
        burntRed: '#4D0000',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        futuristic: ['Orbitron', 'sans-serif'],
      },
      boxShadow: {
        'electric-cyan': '0 0 15px rgba(0, 255, 255, 0.4), 0 0 30px rgba(0, 255, 255, 0.1)',
        'neon-green': '0 0 20px rgba(0, 255, 153, 0.5), 0 0 40px rgba(0, 255, 153, 0.2)',
        'neon-green-vibrant': '0 0 25px rgba(0, 255, 153, 0.7), 0 0 50px rgba(0, 255, 153, 0.3)',
        'surgical-blue': '0 0 15px rgba(0, 229, 255, 0.3)',
        'neon-blue': '0 0 20px rgba(0, 102, 255, 0.5), 0 0 40px rgba(0, 102, 255, 0.2)',
        'neon-pink': '0 0 15px rgba(255, 0, 204, 0.3)',
        'neon-red': '0 0 15px rgba(255, 49, 49, 0.3)',
        'glass-cyan': '0 8px 32px 0 rgba(0, 255, 255, 0.05)',
      },
      animation: {
        'node-pulse': 'nodePulse 3s infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 4s linear infinite',
        'inner-glow': 'innerGlow 2s infinite alternate',
        'stream': 'stream 20s linear infinite',
        'spin-slow': 'spin 3s linear infinite',
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
      },
      keyframes: {
        innerGlow: {
          '0%': { boxShadow: 'inset 0 0 5px rgba(0, 255, 255, 0.2)' },
          '100%': { boxShadow: 'inset 0 0 15px rgba(0, 255, 255, 0.5)' }
        },
        nodePulse: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.5)', filter: 'blur(1px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        stream: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' }
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 255, 153, 0.5), 0 0 40px rgba(0, 255, 153, 0.2)' },
          '50%': { boxShadow: '0 0 35px rgba(0, 255, 153, 0.8), 0 0 70px rgba(0, 255, 153, 0.4)' }
        }
      }
    },
  },
  plugins: [],
}
