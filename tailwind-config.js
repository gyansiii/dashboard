window.tailwind = window.tailwind || {};
window.tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        barlow: ['"Barlow"', "sans-serif"],
        display: ['"Fraunces"', '"Georgia"', "serif"]
      },
      colors: {
        coffee: {
          bg: "#f6f1ea",
          surface: "#fff9f3",
          text: "#2f2925",
          muted: "#6f635b",
          line: "#dfd2c5",
          green: "#dce7df",
          blue: "#f1d3cb",
          orange: "#efb54a",
          pink: "#f4cdc3",
          danger: "#b85c53",
          accent: "#8f5347",
          cream: "#fffdf9",
          cocoa: "#5b4338",
          gold: "#d89c34",
          ink: "#201a17"
        }
      },
      boxShadow: {
        coffee: "0 16px 32px rgba(90, 70, 57, 0.12)",
        "coffee-lg": "0 24px 54px rgba(90, 70, 57, 0.16)",
        "coffee-modal": "0 28px 64px rgba(47, 41, 37, 0.24)",
        "coffee-card": "0 12px 28px rgba(90, 70, 57, 0.1)"
      },
      borderRadius: {
        coffee: "18px",
        "coffee-lg": "24px",
        "coffee-xl": "30px"
      }
    }
  }
};
