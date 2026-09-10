/**
 * Placement OS Design System Tokens
 * Source of truth for styling constants, design language, and themed properties.
 */

export const colors = {
  // Base Canvas & Layering
  background: '#050505',
  surface: {
    DEFAULT: '#0B0B0D',
    subtle: '#0E0E11',
    hover: '#131317',
    active: '#17171C',
  },
  card: {
    DEFAULT: '#111114',
    hover: '#16161B',
    active: '#1A1A22',
  },
  border: {
    DEFAULT: '#222228',
    subtle: '#1A1A20',
    highlight: '#2E2E38',
    focus: '#4F46E5',
  },
  // Text Contrast Hierarchy
  text: {
    primary: '#FFFFFF',
    secondary: '#8E8EA0',
    muted: '#636375',
    subtle: '#4B4B5A',
  },
  // Primary: Electric Blue / Violet
  primary: {
    50: '#EEF2FF',
    100: '#E0E7FF',
    200: '#C7D2FE',
    300: '#A5B4FC',
    400: '#818CF8',
    500: '#6366F1',
    600: '#4F46E5',
    700: '#4338CA',
    DEFAULT: '#6366F1',
    electric: '#4F46E5',
    violet: '#7C3AED',
    cyan: '#06B6D4',
  },
  // Functional Status Badges & Indicators
  status: {
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },
  accent: {
    emerald: '#10B981',
    amber: '#F59E0B',
    rose: '#F43F5E',
    cyan: '#06B6D4',
    purple: '#8B5CF6',
  },
} as const;

export const typography = {
  fontFamily: {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', Menlo, Monaco, Consolas, monospace",
  },
  fontSize: {
    '2xs': '0.6875rem', // 11px
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    lg: '1.125rem',    // 18px
    xl: '1.25rem',     // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
  },
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const borderRadius = {
  xs: '4px',
  sm: '6px',
  md: '8px',
  lg: '10px',
  xl: '12px',
  '2xl': '16px',
  '3xl': '20px',
  full: '9999px',
} as const;

export const shadows = {
  cardSubtle: '0 1px 2px 0 rgba(0, 0, 0, 0.4), 0 0 0 1px #222228',
  cardHover: '0 4px 20px -2px rgba(0, 0, 0, 0.6), 0 0 0 1px #2E2E36',
  modal: '0 20px 50px -10px rgba(0, 0, 0, 0.8), 0 0 0 1px #2A2A32',
  // Targeted Restrained Glows (Used exclusively for AI, scores, CTAs, active states)
  glowPrimary: '0 0 25px -5px rgba(99, 102, 241, 0.35)',
  glowElectric: '0 0 25px -5px rgba(79, 70, 229, 0.40)',
  glowAi: '0 0 30px -5px rgba(124, 58, 237, 0.35)',
  glowScore: '0 0 20px -5px rgba(16, 185, 129, 0.35)',
  glowActive: '0 0 16px -2px rgba(99, 102, 241, 0.25)',
} as const;

export const transitions = {
  fast: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
  base: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
  smooth: 'all 300ms cubic-bezier(0.16, 1, 0.3, 1)',
} as const;
