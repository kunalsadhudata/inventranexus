
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  darkMode: "class",

  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#151E30",
          blue: "#4F46E5",
          hover: "#4338CA",
          soft: "#EEF2FF",
          indigo: "#6366F1",
          cyan: "#22D3EE",
          midnight: "#090E1A",
        },

        surface: {
          light: "#F4F5FA",
          white: "#FFFFFF",
          dark: "#090E1A",
          panel: "#151E30",
        },

        ink: {
          primary: "#111827",
          secondary: "#475569",
          muted: "#64748B",
          inverse: "#F8FAFC",
        },

        line: {
          light: "#E2E8F0",
          dark: "#293449",
        },

        success: {
          DEFAULT: "#10B981",
          soft: "#ECFDF5",
        },

        warning: {
          DEFAULT: "#F59E0B",
          soft: "#FFFBEB",
        },

        danger: {
          DEFAULT: "#DC2626",
          soft: "#FEF2F2",
        },
      },

      fontFamily: {
        sans: [
          "Inter",
          "Segoe UI",
          "system-ui",
          "sans-serif",
        ],
      },

      boxShadow: {
        card: "0 2px 8px rgba(15, 23, 42, 0.05)",
        elevated: "0 12px 32px rgba(79, 70, 229, 0.12)",
        dropdown: "0 12px 32px rgba(15, 23, 42, 0.16)",
        glow: "0 0 24px rgba(99, 102, 241, 0.20)",
      },

      borderRadius: {
        panel: "16px",
        control: "10px",
      },

      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, #4F46E5, #6366F1)",
        "accent-gradient":
          "linear-gradient(135deg, #6366F1, #22D3EE)",
      },

      transitionDuration: {
        250: "250ms",
      },
    },
  },

  plugins: [],
};
