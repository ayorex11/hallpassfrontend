/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        'hp-blue':   '#38bdf8',
        'hp-green':  '#34d399',
        'hp-warn':   '#fbbf24',
        'hp-danger': '#f87171',
        'hp-bg':     '#060818',
        'hp-mid':    '#0a1128',
        'hp-indigo': '#6366f1',
      },
      backdropBlur: {
        glass: '20px',
      },
      boxShadow: {
        'glow-blue':  '0 0 24px rgba(56, 189, 248, 0.4)',
        'glow-green': '0 0 24px rgba(52, 211, 153, 0.35)',
      },
      animation: {
        'float-up': 'float-up 0.4s ease both',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
      },
    },
  },
  plugins: [],
}
