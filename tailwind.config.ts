import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './packages/eveq/src/**/*.{js,ts,jsx,tsx}', './lib/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        eveq: {
          bg: 'var(--eveq-bg)',
          panel: 'var(--eveq-panel)',
          panel2: 'var(--eveq-panel-2)',
          ink: 'var(--eveq-ink)',
          muted: 'var(--eveq-muted)',
          accent: 'var(--eveq-accent)',
          accent2: 'var(--eveq-accent-2)',
          accent3: 'var(--eveq-accent-3)',
        },
      },
      boxShadow: {
        glow: '0 0 28px color-mix(in srgb, var(--eveq-accent-3) 34%, transparent)',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['var(--font-display)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
