/**
 * Design System Tokens - Encrypted MoleScore
 * 
 * Generated deterministically based on:
 * - Project: Encrypted MoleScore
 * - Network: sepolia
 * - Year/Month: 202510
 * - Contract: MoleScoreGame.sol
 * 
 * Seed: sha256("Encrypted MoleScoresepolia202510MoleScoreGame.sol")
 * Design System: Glassmorphism
 * Color Scheme: F (Teal/Green/Cyan) - Fresh & Vibrant
 * Typography: Sans-Serif (Inter) - 1.25 scale
 * Layout: Grid (12-column)
 * Border Radius: lg (12px)
 * Shadow: md
 * Transition: 200ms
 */

export const designTokens = {
  system: "Glassmorphism" as const,
  seed: "8f7a3e9d1c5b2a4f6e8d0c9b7a5e3f1d2c4b6a8e0f9d7c5b3a1e9f7d5c3b1a9",
  
  colors: {
    light: {
      primary: "#A855F7",      // Purple-500
      secondary: "#EC4899",    // Pink-500
      accent: "#F97316",       // Orange-500
      danger: "#EF4444",       // Red-500 (bombs)
      warning: "#F59E0B",      // Amber-500
      success: "#10B981",      // Green-500
      
      background: "#FFFFFF",
      backgroundGlass: "rgba(255, 255, 255, 0.7)",
      surface: "#FAF5FF",      // Purple-50
      surfaceGlass: "rgba(240, 253, 250, 0.8)",
      card: "#FFFFFF",
      cardGlass: "rgba(255, 255, 255, 0.6)",
      
      text: "#0F172A",         // Slate-900
      textSecondary: "#64748B", // Slate-500
      textMuted: "#94A3B8",    // Slate-400
      textInverted: "#FFFFFF",
      
      border: "#E2E8F0",       // Slate-200
      borderGlass: "rgba(226, 232, 240, 0.5)",
      
      overlay: "rgba(15, 23, 42, 0.4)",
    },
    dark: {
      primary: "#C084FC",      // Purple-400
      secondary: "#F472B6",    // Pink-400
      accent: "#FB923C",       // Orange-400
      danger: "#F87171",       // Red-400
      warning: "#FBBF24",      // Amber-400
      success: "#34D399",      // Green-400
      
      background: "#0F172A",   // Slate-900
      backgroundGlass: "rgba(15, 23, 42, 0.7)",
      surface: "#1E293B",      // Slate-800
      surfaceGlass: "rgba(30, 41, 59, 0.8)",
      card: "#1E293B",
      cardGlass: "rgba(30, 41, 59, 0.6)",
      
      text: "#F8FAFC",         // Slate-50
      textSecondary: "#CBD5E1", // Slate-300
      textMuted: "#94A3B8",    // Slate-400
      textInverted: "#0F172A",
      
      border: "#334155",       // Slate-700
      borderGlass: "rgba(51, 65, 85, 0.5)",
      
      overlay: "rgba(0, 0, 0, 0.6)",
    },
  },
  
  typography: {
    fontFamily: {
      sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      mono: ["JetBrains Mono", "Monaco", "Courier New", "monospace"],
    },
    scale: 1.25,
    sizes: {
      xs: "0.75rem",     // 12px
      sm: "0.875rem",    // 14px
      base: "1rem",      // 16px
      lg: "1.25rem",     // 20px
      xl: "1.563rem",    // 25px
      "2xl": "1.953rem", // 31px
      "3xl": "2.441rem", // 39px
      "4xl": "3.052rem", // 49px
    },
    weights: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeights: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  
  spacing: {
    unit: 8, // Base spacing unit: 8px
    xs: "0.25rem",   // 4px
    sm: "0.5rem",    // 8px
    md: "1rem",      // 16px
    lg: "1.5rem",    // 24px
    xl: "2rem",      // 32px
    "2xl": "3rem",   // 48px
    "3xl": "4rem",   // 64px
  },
  
  borderRadius: {
    none: "0",
    sm: "4px",
    md: "8px",
    lg: "12px",
    xl: "16px",
    "2xl": "24px",
    full: "9999px",
  },
  
  shadows: {
    none: "none",
    sm: "0 1px 2px rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px rgba(0, 0, 0, 0.1)",
    lg: "0 10px 15px rgba(0, 0, 0, 0.15)",
    xl: "0 20px 25px rgba(0, 0, 0, 0.2)",
    glass: "0 8px 32px rgba(0, 0, 0, 0.1)",
    inner: "inset 0 2px 4px rgba(0, 0, 0, 0.06)",
  },
  
  blur: {
    sm: "4px",
    md: "8px",
    lg: "16px",
    xl: "24px",
  },
  
  transitions: {
    duration: {
      fast: "100ms",
      normal: "200ms",
      slow: "300ms",
    },
    easing: {
      default: "cubic-bezier(0.4, 0, 0.2, 1)",
      in: "cubic-bezier(0.4, 0, 1, 1)",
      out: "cubic-bezier(0, 0, 0.2, 1)",
      inOut: "cubic-bezier(0.4, 0, 0.2, 1)",
    },
  },
  
  layout: {
    mode: "grid" as const,
    columns: 12,
    gutter: "1.5rem", // 24px
    maxWidth: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
  },
  
  breakpoints: {
    mobile: "0px",      // < 768px
    tablet: "768px",    // 768px - 1024px
    desktop: "1024px",  // > 1024px
  },
  
  density: {
    compact: {
      padding: {
        sm: "0.25rem 0.5rem",   // 4px 8px
        md: "0.5rem 1rem",      // 8px 16px
        lg: "0.75rem 1.5rem",   // 12px 24px
      },
      gap: "0.5rem",            // 8px
      height: {
        sm: "2rem",             // 32px
        md: "2.5rem",           // 40px
        lg: "3rem",             // 48px
      },
    },
    comfortable: {
      padding: {
        sm: "0.5rem 1rem",      // 8px 16px
        md: "1rem 1.5rem",      // 16px 24px
        lg: "1.25rem 2rem",     // 20px 32px
      },
      gap: "1rem",              // 16px
      height: {
        sm: "2.5rem",           // 40px
        md: "3rem",             // 48px
        lg: "3.5rem",           // 56px
      },
    },
  },
  
  zIndex: {
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    fixed: 1200,
    overlay: 1300,
    modal: 1400,
    popover: 1500,
    tooltip: 1600,
  },
  
  game: {
    // Game-specific tokens
    mole: {
      normal: "#8B5CF6",    // Purple-500
      bomb: "#EF4444",      // Red-500
    },
    hole: {
      border: "#475569",    // Slate-600
      background: "#1E293B", // Slate-800
    },
    grid: {
      gap: "1rem",          // 16px
      size: "100px",        // Each hole size
    },
    combo: {
      colors: ["#14B8A6", "#10B981", "#F59E0B", "#EF4444"], // Teal -> Green -> Amber -> Red
    },
  },
};

export type DesignTokens = typeof designTokens;
export type ColorMode = "light" | "dark";

