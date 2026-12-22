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
        bg: '#07060B',
        surface: '#100E17',
        'surface-elevated': '#18151F',
        ink: '#F3EFE7',
        muted: '#8E8999',
        accent: '#FF5B23',
        secondary: '#8C6CFF',
        cyan: '#3DF5C8',
        line: 'rgba(243, 239, 231, 0.1)',
        'line-strong': 'rgba(243, 239, 231, 0.22)',
      },
      fontFamily: {
        display: ['var(--font-archivo)', '"Archivo"', 'system-ui', 'sans-serif'],
        sans: ['var(--font-archivo)', '"Archivo"', 'system-ui', 'sans-serif'],
        serif: ['var(--font-instrument)', '"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['var(--font-jetbrains)', '"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        hero: ['clamp(4rem, 14vw, 13rem)', { lineHeight: '0.88', letterSpacing: '-0.015em' }],
        mega: ['clamp(3.4rem, 13.5vw, 15rem)', { lineHeight: '0.84', letterSpacing: '-0.04em' }],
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
        'in-out-circ': 'cubic-bezier(0.85, 0, 0.15, 1)',
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(255, 91, 35, 0.45)',
        'glow-orange': '0 0 40px -8px rgba(255, 91, 35, 0.45)',
        'glow-violet': '0 0 60px -10px rgba(140, 108, 255, 0.5)',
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
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.8s ease-in-out infinite',
        'scroll-cue': 'scroll-cue 1.9s cubic-bezier(0.16, 1, 0.3, 1) infinite',
        'spin-slow': 'spin-slow 14s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
