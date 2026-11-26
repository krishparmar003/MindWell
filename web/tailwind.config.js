/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sage: {
          DEFAULT: '#2D7066',
          light: '#E6F2F0',
          mid: '#4A9089',
          dark: '#1F5249',
        },
        marigold: {
          DEFAULT: '#E8A030',
          light: '#FEF3DC',
          dark: '#B87820',
        },
        lavender: {
          DEFAULT: '#8B73C0',
          light: '#EDE8F8',
          dark: '#6A55A0',
        },
        rose: {
          DEFAULT: '#D97B7B',
          light: '#FAEAEA',
        },
        parchment: '#FAF7F2',
        sand: '#EFEBe2',
        warmwhite: '#FFFEF9',
        border: '#E5E1D9',
        danger: '#C4746B',
        warmtext: '#1E1B16',
        muted: '#7A7470',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'card': '0 2px 16px rgba(30,27,22,0.07), 0 1px 3px rgba(30,27,22,0.04)',
        'card-hover': '0 8px 32px rgba(30,27,22,0.12), 0 2px 8px rgba(30,27,22,0.06)',
        'glow-sage': '0 0 24px rgba(45,112,102,0.22)',
        'glow-marigold': '0 0 24px rgba(232,160,48,0.28)',
        'inset-top': 'inset 0 1px 0 rgba(255,255,255,0.6)',
        'bubble-user': '0 4px 16px rgba(45,112,102,0.25)',
        'bubble-ai': '0 2px 12px rgba(30,27,22,0.06)',
      },
      animation: {
        'fade-in': 'fade-in 0.4s cubic-bezier(0.16,1,0.3,1)',
        'slide-up': 'slide-up 0.5s cubic-bezier(0.16,1,0.3,1)',
        'slide-up-d1': 'slide-up 0.5s cubic-bezier(0.16,1,0.3,1) 0.08s both',
        'slide-up-d2': 'slide-up 0.5s cubic-bezier(0.16,1,0.3,1) 0.16s both',
        'slide-up-d3': 'slide-up 0.5s cubic-bezier(0.16,1,0.3,1) 0.24s both',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.16,1,0.3,1)',
        'float': 'float 7s ease-in-out infinite',
        'float-slow': 'float 11s ease-in-out infinite',
        'float-d1': 'float 8s ease-in-out 1.5s infinite',
        'float-d2': 'float 9s ease-in-out 3s infinite',
        'blob-morph': 'blob-morph 14s ease-in-out infinite',
        'blob-morph-d': 'blob-morph 18s ease-in-out 4s infinite',
        'bounce-dot': 'bounce-dot 1.4s infinite ease-in-out',
        'pulse-ring': 'pulse-ring 1.2s cubic-bezier(0.4,0,0.6,1) infinite',
        'bar-rise': 'bar-rise 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'shimmer': 'shimmer 2.5s linear infinite',
        'wave-bar': 'wave-bar 1.2s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
        'ping-soft': 'ping-soft 2s cubic-bezier(0,0,0.2,1) infinite',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'float': {
          '0%,100%': { transform: 'translateY(0px) rotate(0deg)' },
          '33%': { transform: 'translateY(-14px) rotate(3deg)' },
          '66%': { transform: 'translateY(-7px) rotate(-2deg)' },
        },
        'blob-morph': {
          '0%,100%': { borderRadius: '62% 38% 46% 54% / 60% 44% 56% 40%' },
          '25%': { borderRadius: '40% 60% 54% 46% / 48% 56% 44% 52%' },
          '50%': { borderRadius: '55% 45% 38% 62% / 42% 58% 42% 58%' },
          '75%': { borderRadius: '46% 54% 60% 40% / 54% 38% 62% 46%' },
        },
        'bounce-dot': {
          '0%,80%,100%': { transform: 'scale(0)', opacity: '0.5' },
          '40%': { transform: 'scale(1)', opacity: '1' },
        },
        'pulse-ring': {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(239,68,68,0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(239,68,68,0)' },
        },
        'bar-rise': {
          from: { transform: 'scaleY(0)', transformOrigin: 'bottom' },
          to: { transform: 'scaleY(1)', transformOrigin: 'bottom' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'wave-bar': {
          '0%,100%': { transform: 'scaleY(0.4)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'ping-soft': {
          '75%,100%': { transform: 'scale(2)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}
