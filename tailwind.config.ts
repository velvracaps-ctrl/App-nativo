import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      screens: {
        // Pequeno breakpoint para iPhone SE (320px) e similares
        xs: "380px",
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
      // ─────────────────────────────────────────────────────────────
      // Apple HIG / SF type scale — compact, native-feel app sizing.
      // Centralizing here means every existing `text-xs..5xl` usage
      // across the app is rebalanced without per-component edits.
      // Mapping (px @ 16px root):
      //   xs   = Caption2  (11px)
      //   sm   = Footnote  (13px)
      //   base = Subhead   (15px)  ← natural body
      //   lg   = Headline  (17px)
      //   xl   = Title3    (19px)
      //   2xl  = Title2    (22px)
      //   3xl  = Title1    (26px)
      //   4xl  = LargeT-   (30px)
      //   5xl  = LargeT+   (38px)
      // ─────────────────────────────────────────────────────────────
      fontSize: {
        // Sizes pull from CSS variables (single source of truth in
        // src/styles/density-tokens.css). This makes Tailwind's text-*
        // utilities respond automatically to breakpoint overrides
        // without needing per-utility media queries.
        'xs':   ['var(--fs-xs)',   { lineHeight: 'var(--lh-xs)',   letterSpacing: 'var(--tr-normal)',  fontWeight: '400' }],
        'sm':   ['var(--fs-sm)',   { lineHeight: 'var(--lh-sm)',   letterSpacing: 'var(--tr-snug)',    fontWeight: '400' }],
        'base': ['var(--fs-base)', { lineHeight: 'var(--lh-base)', letterSpacing: 'var(--tr-snug)',    fontWeight: '400' }],
        'lg':   ['var(--fs-lg)',   { lineHeight: 'var(--lh-lg)',   letterSpacing: 'var(--tr-tight)',   fontWeight: '600' }],
        'xl':   ['var(--fs-xl)',   { lineHeight: 'var(--lh-xl)',   letterSpacing: 'var(--tr-tight)',   fontWeight: '600' }],
        '2xl':  ['var(--fs-2xl)',  { lineHeight: 'var(--lh-2xl)',  letterSpacing: 'var(--tr-tight)',   fontWeight: '600' }],
        '3xl':  ['var(--fs-3xl)',  { lineHeight: 'var(--lh-3xl)',  letterSpacing: 'var(--tr-tighter)', fontWeight: '700' }],
        '4xl':  ['var(--fs-4xl)',  { lineHeight: 'var(--lh-4xl)',  letterSpacing: 'var(--tr-tighter)', fontWeight: '700' }],
        '5xl':  ['var(--fs-5xl)',  { lineHeight: 'var(--lh-5xl)',  letterSpacing: 'var(--tr-tighter)', fontWeight: '700' }],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
      letterSpacing: {
        tighter: '-0.031em',
        tight: '-0.02em',
        normal: '0',
        wide: '0.01em',
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0", opacity: "0" },
          to: { height: "var(--radix-accordion-content-height)", opacity: "1" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)", opacity: "1" },
          to: { height: "0", opacity: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-out": {
          "0%": { opacity: "1", transform: "translateY(0)" },
          "100%": { opacity: "0", transform: "translateY(10px)" },
        },
        "scale-in": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "slide-in-left": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "bounce-in": {
          "0%": { transform: "scale(0.3)", opacity: "0" },
          "50%": { transform: "scale(1.05)" },
          "70%": { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "wiggle": {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        "bounce-subtle": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-3px)" },
        },
        "pop": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.3)" },
          "100%": { transform: "scale(1)" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "shimmer-slide": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "splash-in": {
          "0%": { opacity: "0", transform: "scale(0.92)" },
          "60%": { opacity: "1", transform: "scale(1.02)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.08)" },
        },
        "loading-dot": {
          "0%, 80%, 100%": { opacity: "0.3", transform: "scale(0.8)" },
          "40%": { opacity: "1", transform: "scale(1.2)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "fade-out": "fade-out 0.3s ease-out",
        "scale-in": "scale-in 0.2s ease-out",
        "slide-in-right": "slide-in-right 0.3s ease-out",
        "slide-in-left": "slide-in-left 0.3s ease-out",
        "bounce-in": "bounce-in 0.5s ease-out",
        "wiggle": "wiggle 0.3s ease-in-out",
        "bounce-subtle": "bounce-subtle 0.3s ease-out",
        "pop": "pop 0.2s ease-out",
        "gradient-x": "gradient-x 3s ease infinite",
        "shimmer": "shimmer 2s linear infinite",
        "shimmer-slide": "shimmer-slide 1.8s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite",
        "float": "float 3s ease-in-out infinite",
        "splash-in": "splash-in 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
        "pulse-glow": "pulse-glow 2.2s ease-in-out infinite",
        "loading-dot": "loading-dot 1.2s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
