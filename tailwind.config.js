/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        flavoro: {
          canvas: 'var(--bg-canvas)',
          surface: 'var(--bg-surface)',
          elevated: 'var(--bg-elevated)',
          recessed: 'var(--bg-recessed)',
          primary: 'var(--accent-primary)',
          hover: 'var(--accent-hover)',
          gold: 'var(--accent-gold)',
          soft: 'var(--accent-soft)',
          body: 'var(--text-body)',
          muted: 'var(--text-muted)',
          borderSubtle: 'var(--border-subtle)',
          borderAccent: 'var(--border-accent)',
        },
        obsidian: {
          950: '#070504',
          900: '#120F0D',
          850: '#1B1613',
          800: '#251E1A',
        },
        tangerine: {
          400: '#FFA000',
          500: '#FF5500',
          600: '#E64A00',
          700: '#CC3D00',
        },
        golden: {
          400: '#FACC15',
          500: '#F8B12C',
        },
        gold: {
          300: '#fde68a',
          400: '#fbbf24',
          500: '#F8B12C',
          600: '#d97706',
          700: '#b45309',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        script: ['"Dancing Script"', '"Great Vibes"', '"Kaushan Script"', 'cursive'],
        brand: ['"Kaushan Script"', 'cursive'],
        sans: ['"Poppins"', 'sans-serif'],
      },
      boxShadow: {
        'orange-glow': '0 0 28px rgba(255, 138, 0, 0.42)',
        'orange-sm': '0 0 14px rgba(255, 138, 0, 0.34)',
        'gold-glow': '0 0 24px rgba(255, 184, 0, 0.35)',
        'card-deep': '0 24px 60px rgba(0, 0, 0, 0.78)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      },
      animation: {
        'float-slow': 'float 5s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        'spin-slow': 'spinSlow 25s linear infinite',
      }
    },
  },
  plugins: [],
}
