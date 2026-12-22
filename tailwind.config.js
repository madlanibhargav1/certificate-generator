/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#000000', panel: '#0b0b0f', soft: '#15151b' },
        line: '#2e2e38',
        sbg: { pink: '#ff4f8b', blue: '#0a74ff', purple: '#a855f7', green: '#6ee84f', orange: '#ff6a00' },
      },
      fontFamily: {
        sans: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      keyframes: {
        'fade-up': { '0%': { opacity: 0, transform: 'translateY(18px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        'tile-in': { '0%': { opacity: 0, transform: 'scale(.6)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
        'toast-in': { '0%': { opacity: 0, transform: 'translateY(20px) scale(.96)' }, '100%': { opacity: 1, transform: 'translateY(0) scale(1)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.2,.7,.2,1) both',
        'tile-in': 'tile-in .5s cubic-bezier(.2,.8,.2,1) both',
        'toast-in': 'toast-in .35s cubic-bezier(.2,.7,.2,1) both',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
}
