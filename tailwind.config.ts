import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#667085",
        brand: "#1677ff",
        success: "#12b76a",
        danger: "#f04438",
      },
    },
  },
  plugins: [],
};
export default config;
