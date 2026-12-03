import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        crimson: { DEFAULT: "#b4122b", dark: "#8a0d20" },
        emerald2: "#0f766e",
        ink: "#111827",
      },
      fontFamily: { bn: ["var(--font-bn)", "Hind Siliguri", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
