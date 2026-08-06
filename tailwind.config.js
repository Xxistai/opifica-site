/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#090909",
        nearblack: "#11110F",
        ivory: "#F4F0E6",
        paper: "#E9E3D8",
        graphite: "#292824",
        "graphite-muted": "#6E6A62",
        champagne: "#C3A15E",
        "champagne-hi": "#DEC991",
      },
      fontFamily: {
        sans: ["Satoshi", "'Instrument Sans'", "Inter", "system-ui", "sans-serif"],
        serif: ["Newsreader", "Georgia", "serif"],
      },
      borderColor: {
        "hair-dark": "rgba(244,240,230,0.16)",
        "hair-light": "rgba(41,40,36,0.14)",
      },
      letterSpacing: {
        caps: "0.18em",
      },
    },
  },
  plugins: [],
};
