/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      "colors": {
          "surface": "#fff8f0",
          "surface-dim": "#dfd9d0",
          "surface-bright": "#fff8f0",
          "surface-container-lowest": "#ffffff",
          "surface-container-low": "#f9f2ea",
          "surface-container": "#f3ede4",
          "surface-container-high": "#ede7df",
          "surface-container-highest": "#e8e2d9",
          "on-surface": "#1e1b16",
          "on-surface-variant": "#4e4639",
          "outline": "#7f7667",
          "outline-variant": "#d0c5b4",
          "primary": "#8b5000",
          "on-primary": "#ffffff",
          "primary-container": "#ffdcbe",
          "on-primary-container": "#2c1600",
          "primary-fixed": "#ffdcbe",
          "on-primary-fixed": "#2c1600",
          "secondary": "#705740",
          "on-secondary": "#ffffff",
          "secondary-container": "#fbdabf",
          "on-secondary-container": "#281604",
          "error": "#ba1a1a",
          "on-error": "#ffffff"
      },
      "fontFamily": {
          "display": ["Fraunces", "serif"],
          "headline": ["Fraunces", "serif"],
          "title": ["Instrument Sans", "sans-serif"],
          "body": ["Instrument Sans", "sans-serif"],
          "label": ["Instrument Sans", "sans-serif"],
          "mono": ["Courier Prime", "monospace"]
      },
      "fontSize": {
          "display-lg": ["57px", {"lineHeight": "64px", "letterSpacing": "-0.25px"}],
          "display-md": ["45px", {"lineHeight": "52px", "letterSpacing": "0px"}],
          "display-sm": ["36px", {"lineHeight": "44px", "letterSpacing": "0px"}],
          "headline-lg": ["32px", {"lineHeight": "40px", "letterSpacing": "0px"}],
          "headline-md": ["28px", {"lineHeight": "36px", "letterSpacing": "0px"}],
          "headline-sm": ["24px", {"lineHeight": "32px", "letterSpacing": "0px"}],
          "title-lg": ["22px", {"lineHeight": "28px", "letterSpacing": "0px"}],
          "title-md": ["16px", {"lineHeight": "24px", "letterSpacing": "0.15px", "fontWeight": "500"}],
          "title-sm": ["14px", {"lineHeight": "20px", "letterSpacing": "0.1px", "fontWeight": "500"}],
          "body-lg": ["16px", {"lineHeight": "24px", "letterSpacing": "0.5px"}],
          "body-md": ["14px", {"lineHeight": "20px", "letterSpacing": "0.25px"}],
          "body-sm": ["12px", {"lineHeight": "16px", "letterSpacing": "0.4px"}],
          "label-lg": ["14px", {"lineHeight": "20px", "letterSpacing": "0.1px", "fontWeight": "500"}],
          "label-md": ["12px", {"lineHeight": "16px", "letterSpacing": "0.5px", "fontWeight": "500"}],
          "label-sm": ["11px", {"lineHeight": "16px", "letterSpacing": "0.5px", "fontWeight": "500"}],
          "label-caps": ["11px", {"lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "600", "textTransform": "uppercase"}],
          "mono-data": ["13px", {"lineHeight": "20px", "letterSpacing": "0px"}]
      },
      "spacing": {
          "stack-sm": "8px",
          "stack-md": "16px",
          "stack-lg": "24px",
          "stack-xl": "32px",
          "unit": "8px",
          "gutter": "16px",
          "margin-mobile": "16px",
          "margin-desktop": "24px"
      },
      "maxWidth": {
          "container-max-width": "1200px"
      }
    },
  },
  plugins: [],
}
