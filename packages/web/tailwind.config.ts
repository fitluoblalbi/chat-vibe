import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        pulse: {
          accent: '#7c6ef5',
          green: '#5fd4a4',
          orange: '#f5a157',
          red: '#f07070',
        },
        bg: {
          0: '#06070d',
          1: '#0c0e18',
          2: '#111420',
          3: '#181c2e',
          4: '#1f2235',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        display: ['Unbounded', 'sans-serif'],
      },
      animation: {
        heartbeat: 'pulse-heartbeat 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config
