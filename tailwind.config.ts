import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#07080A',
        surface: '#111318',
        'surface-elevated': '#171A21',
        ink: '#F2F0E9',
        muted: '#8B8F98',
        accent: '#C6FF3D',
        secondary: '#FF6A2B',
        cyan: '#4DE1FF',
        line: 'rgba(242, 240, 233, 0.1)',
        'line-strong': 'rgba(242, 240, 233, 0.22)',
      },
      fontFamily: {
        display: ['var(--font-bebas)', '"Bebas Neue"', 'sans-serif'],
        sans: ['var(--font-inter)', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', '"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        hero: ['clamp(4rem, 14vw, 13rem)', { lineHeight: '0.88', letterSpacing: '-0.015em' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },
      opacity: {
        '12': '0.12',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'out-quart': 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(198, 255, 61, 0.35)',
        'glow-orange': '0 0 40px -8px rgba(255, 106, 43, 0.35)',
        panel: '0 24px 80px -24px rgba(0, 0, 0, 0.85)',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        'scroll-cue': {
          '0%': { transform: 'translateY(-4px)', opacity: '0' },
          '40%': { opacity: '1' },
          '100%': { transform: 'translateY(10px)', opacity: '0' },
        },
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.8s ease-in-out infinite',
        'scroll-cue': 'scroll-cue 1.9s cubic-bezier(0.16, 1, 0.3, 1) infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
