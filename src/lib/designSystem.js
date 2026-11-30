/**
 * GLA Online University - Centralized Visual Design System
 * Modeled after official university brand guidelines
 * 
 * Rules:
 * - Professional Indian higher-education university aesthetic
 * - No SaaS/AI startup clichés (no neon glows, no excessive gradients, no glassmorphism)
 * - Controlled container width (never unconstrained stretching on 1920px)
 * - Strict border radii (no oversized 24px/32px rounded cards)
 * - Compact, high-contrast, professional action buttons
 */

export const DESIGN_TOKENS = {
  // Brand Palette
  colors: {
    navy: {
      primary: '#0a1b2d',       // Header top bar and dark accents
      dark: '#071320',
      surface: '#0b1e33',
    },
    green: {
      primary: '#024b30',      // Official GLA Forest Green
      hover: '#013824',
      dark: '#012618',        // Leadership & dark sections
      darker: '#001f13',
      button: '#3e7843',      // Primary Apply button
      buttonHover: '#346638',
      surface: '#f0fdf4',
      tint: '#e6f4ea',
    },
    gold: {
      primary: '#f5b318',      // Official GLA University Gold
      hover: '#df9e0f',
      accent: '#f8c024',
    },
    red: {
      badge: '#d32f2f',       // No-Cost EMI & alert badges
      dark: '#b71c1c',
    },
    surface: {
      white: '#ffffff',
      light: '#f8fafc',       // Clean university section background
      muted: '#f1f5f9',
      form: '#dbe4ee',        // Hero Lead Form surface
      formBtn: '#46824b',
      formBtnHover: '#386b3c',
    },
    text: {
      heading: '#0f172a',     // Slate-900 high contrast
      subheading: '#1e293b',  // Slate-800
      body: '#334155',        // Slate-700
      muted: '#64748b',       // Slate-500
      light: '#94a3b8',
      white: '#ffffff',
      gold: '#f5b318',
    },
    border: {
      subtle: '#e2e8f0',
      medium: '#cbd5e1',
      dark: 'rgba(255, 255, 255, 0.12)',
    }
  },

  // Typography System
  typography: {
    fontFamilies: {
      heading: "'Outfit', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      body: "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    },
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
      black: 900,
    },
    scales: {
      heroDisplay: 'text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight',
      sectionTitle: 'text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight',
      subsectionTitle: 'text-lg sm:text-xl font-bold',
      cardTitle: 'text-base sm:text-lg font-bold',
      bodyLarge: 'text-base sm:text-lg leading-relaxed',
      body: 'text-sm sm:text-base leading-relaxed',
      bodySmall: 'text-xs sm:text-sm leading-normal',
      meta: 'text-[11px] sm:text-xs font-semibold uppercase tracking-wider',
      badge: 'text-[10px] sm:text-[11px] font-bold uppercase tracking-wider',
    }
  },

  // Controlled Layout Width & Rhythm
  layout: {
    containerMaxWidth: '1240px', // Strict bound preventing 1920px horizontal over-stretch
    containerClass: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
    sectionPadding: 'py-14 sm:py-16 lg:py-20',
    sectionPaddingCompact: 'py-8 sm:py-10 lg:py-12',
    sectionHeaderMarginBottom: 'mb-10 sm:mb-12 lg:mb-14',
    gridSpacing: 'gap-6 sm:gap-8',
    gridSpacingCompact: 'gap-4 sm:gap-5',
  },

  // Border Radii (Strictly capped to avoid oversized startup bubble styling)
  radii: {
    badge: 'rounded',       // 4px
    sm: 'rounded-md',       // 6px - buttons, inputs
    card: 'rounded-lg',     // 8px - university cards
    cardLg: 'rounded-xl',   // 12px - hero form, major outer containers
  },

  // Natural Shadows
  shadows: {
    subtle: 'shadow-xs',
    card: 'shadow-sm hover:shadow-md transition-shadow',
    form: 'shadow-xl',
    dropdown: 'shadow-xl',
  },

  // Image Aspect Ratio Standards
  aspectRatios: {
    cardHeader: 'aspect-[16/10]', // Program cards & feature cards
    portrait: 'aspect-[4/5]',     // Faculty & leader photos
    banner: 'aspect-[16/7]',       // Campus panorama
    recruiterLogo: 'h-8 sm:h-9 object-contain', // Brand logo containment
  },

  // Responsive Breakpoints Checklist (Preserving identical hierarchy across all)
  breakpoints: {
    xsNarrow: 320,  // iPhone SE narrow
    xs: 375,        // iPhone standard
    smNarrow: 390,  // iPhone 14/15
    sm: 414,        // iPhone Plus / Max
    md: 768,        // iPad portrait
    lg: 1024,       // Small desktop / iPad landscape
    xl: 1280,       // Standard desktop
    '2xl': 1440,    // MacBook Pro / 2K
    '3xl': 1920,    // Full HD widescreen (strictly controlled container)
  }
};
