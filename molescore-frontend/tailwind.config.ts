import type { Config } from "tailwindcss";
import { designTokens } from "./design-tokens";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: designTokens.colors.light.primary,
        secondary: designTokens.colors.light.secondary,
        accent: designTokens.colors.light.accent,
        danger: designTokens.colors.light.danger,
        background: designTokens.colors.light.background,
        foreground: designTokens.colors.light.text,
        border: designTokens.colors.light.border,
      },
      fontFamily: {
        sans: designTokens.typography.fontFamily.sans,
        mono: designTokens.typography.fontFamily.mono,
      },
      fontSize: designTokens.typography.sizes,
      borderRadius: designTokens.borderRadius,
      boxShadow: designTokens.shadows,
      backdropBlur: designTokens.blur,
      transitionDuration: {
        DEFAULT: designTokens.transitions.duration.normal,
      },
      transitionTimingFunction: {
        DEFAULT: designTokens.transitions.easing.default,
      },
      maxWidth: designTokens.layout.maxWidth,
      screens: {
        mobile: designTokens.breakpoints.mobile,
        tablet: designTokens.breakpoints.tablet,
        desktop: designTokens.breakpoints.desktop,
      },
    },
  },
  plugins: [],
};

export default config;

