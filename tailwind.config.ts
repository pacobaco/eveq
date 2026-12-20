import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./packages/live-sessions/src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        babylon: {
          bg: "var(--live-bg)",
          panel: "var(--live-panel)",
          panel2: "var(--live-panel-2)",
          ink: "var(--live-ink)",
          muted: "var(--live-muted)",
          gold: "var(--live-gold)",
          amber: "var(--live-amber)",
          red: "var(--live-red)",
        },
      },
      boxShadow: {
        glow: "0 0 28px rgba(122,36,50,.34)",
      },
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
