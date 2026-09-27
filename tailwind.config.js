/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ── MATERIAL DESIGN 3 SURFACE TOKENS (Light Mode Professional) ──
        'surface-container-lowest': '#ffffff',
        'surface-container-low':    '#f9fafb',
        'surface-container':        '#f3f4f6',
        'surface-container-high':   '#e5e7eb',
        'surface-container-highest':'#d1d5db',
        'surface-variant':          '#e5e7eb',
        'surface-dim':              '#d1d5db',
        'surface-bright':           '#ffffff',
        'surface':                  '#f9fafb',
        'on-surface':               '#111827',
        'on-surface-variant':       '#4b5563',
        'inverse-surface':          '#1f2937',
        'inverse-on-surface':       '#f9fafb',
        'outline':                  '#9ca3af',
        'outline-variant':          '#d1d5db',

        // Primary
        'primary':                  '#c0c1ff',
        'on-primary':               '#1000a9',
        'primary-container':        '#8083ff',
        'on-primary-container':     '#0d0096',
        'primary-fixed':            '#e1e0ff',
        'primary-fixed-dim':        '#c0c1ff',
        'on-primary-fixed':         '#07006c',
        'on-primary-fixed-variant': '#2f2ebe',
        'inverse-primary':          '#494bd6',

        // Secondary
        'secondary':                '#d2bbff',
        'on-secondary':             '#3f008e',
        'secondary-container':      '#6001d1',
        'on-secondary-container':   '#c9aeff',
        'secondary-fixed':          '#eaddff',
        'secondary-fixed-dim':      '#d2bbff',
        'on-secondary-fixed':       '#25005a',
        'on-secondary-fixed-variant':'#5a00c6',

        // Tertiary
        'tertiary':                 '#2fd9f4',
        'on-tertiary':              '#00363e',
        'tertiary-container':       '#008395',
        'on-tertiary-container':    '#000608',
        'tertiary-fixed':           '#a2eeff',
        'tertiary-fixed-dim':       '#2fd9f4',
        'on-tertiary-fixed':        '#001f25',
        'on-tertiary-fixed-variant':'#004e5a',

        // Error
        'error':                    '#dc2626',
        'on-error':                 '#ffffff',
        'error-container':          '#fecaca',
        'on-error-container':       '#7f1d1d',

        // Background / Surface
        'background':               '#f9fafb',
        'on-background':            '#111827',
        'surface-tint':             '#4f46e5',

        // ── LEGACY DESIGN TOKENS (Light Mode) ──
        'bg-base': '#ffffff',
        'card': {
          DEFAULT: '#ffffff',
          hover: '#f9fafb',
          active: '#f3f4f6',
        },
        'border-col': {
          DEFAULT: '#e5e7eb',
          subtle: '#f3f4f6',
          focus: '#4F46E5',
          highlight: '#3B82F6',
        },
        'text-col': {
          primary: '#111827',
          secondary: '#4b5563',
          muted: '#6b7280',
          subtle: '#9ca3af',
        },
        'primary-brand': {
          50:  '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
          DEFAULT: '#6366F1',
          electric: '#4F46E5',
          violet: '#7C3AED',
          cyan: '#06B6D4',
        },
        'accent': {
          emerald: '#10B981',
          amber:   '#F59E0B',
          rose:    '#F43F5E',
          sky:     '#0284C7',
          purple:  '#8B5CF6',
        },
        'status': {
          success: '#10B981',
          warning: '#F59E0B',
          error:   '#EF4444',
          info:    '#3B82F6',
        },
      },

      fontFamily: {
        // MD3 semantic font families
        'telemetry-lg': ['JetBrains Mono', 'monospace'],
        'headline-md':  ['Inter', 'sans-serif'],
        'headline-sm':  ['Inter', 'sans-serif'],
        'telemetry-md': ['JetBrains Mono', 'monospace'],
        'body-lg':      ['Inter', 'sans-serif'],
        'telemetry-sm': ['JetBrains Mono', 'monospace'],
        'body-md':      ['Inter', 'sans-serif'],
        'headline-lg':  ['Inter', 'sans-serif'],
        'display-lg-mobile': ['Inter', 'sans-serif'],
        'label-caps':   ['JetBrains Mono', 'monospace'],
        'display-lg':   ['Inter', 'sans-serif'],
        'headline-lg-mobile': ['Inter', 'sans-serif'],
        'body-sm':      ['Inter', 'sans-serif'],
        // Legacy
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },

      fontSize: {
        // MD3 semantic font sizes
        'telemetry-lg':       ['18px', { lineHeight: '22px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'headline-md':        ['20px', { lineHeight: '26px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'headline-sm':        ['16px', { lineHeight: '22px', letterSpacing: '-0.015em', fontWeight: '500' }],
        'telemetry-md':       ['13px', { lineHeight: '18px', letterSpacing: '-0.01em', fontWeight: '500' }],
        'body-lg':            ['15px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '400' }],
        'telemetry-sm':       ['11px', { lineHeight: '16px', letterSpacing: '0.02em', fontWeight: '400' }],
        'body-md':            ['13px', { lineHeight: '20px', letterSpacing: '-0.005em', fontWeight: '400' }],
        'headline-lg':        ['28px', { lineHeight: '34px', letterSpacing: '-0.025em', fontWeight: '600' }],
        'display-lg-mobile':  ['30px', { lineHeight: '36px', letterSpacing: '-0.03em', fontWeight: '600' }],
        'label-caps':         ['10px', { lineHeight: '14px', letterSpacing: '0.08em', fontWeight: '600' }],
        'display-lg':         ['40px', { lineHeight: '48px', letterSpacing: '-0.035em', fontWeight: '600' }],
        'headline-lg-mobile': ['22px', { lineHeight: '28px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'body-sm':            ['12px', { lineHeight: '18px', letterSpacing: '0em', fontWeight: '400' }],
        // Legacy
        '2xs': ['0.6875rem', { lineHeight: '0.875rem' }],
        'xs':  ['0.75rem',   { lineHeight: '1rem' }],
        'sm':  ['0.875rem',  { lineHeight: '1.25rem' }],
        'base':['1rem',      { lineHeight: '1.5rem' }],
        'lg':  ['1.125rem',  { lineHeight: '1.75rem' }],
        'xl':  ['1.25rem',   { lineHeight: '1.875rem' }],
        '2xl': ['1.5rem',    { lineHeight: '2rem' }],
        '3xl': ['1.875rem',  { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem',   { lineHeight: '2.75rem' }],
        '5xl': ['3rem',      { lineHeight: '3.5rem' }],
      },

      spacing: {
        'margin':          '1rem',
        'space-md':        '0.75rem',
        'space-xs':        '0.25rem',
        'space-lg':        '1.25rem',
        'margin-tablet':   '1.5rem',
        'space-xl':        '2rem',
        'space-2xl':       '3rem',
        'gutter':          '1rem',
        'space-sm':        '0.5rem',
        'margin-desktop':  '2.5rem',
        'gutter-desktop':  '1.5rem',
      },

      borderRadius: {
        'DEFAULT': '0.125rem',
        'lg':      '0.25rem',
        'xl':      '0.5rem',
        'full':    '0.75rem',
        // Legacy
        'xs':  '4px',
        'sm':  '6px',
        'md':  '10px',
        '2xl': '20px',
        '3xl': '24px',
      },

      boxShadow: {
        'card-subtle':  '0 1px 2px 0 rgba(0, 0, 0, 0.4), 0 0 0 1px #222228',
        'card-hover':   '0 4px 20px -2px rgba(0, 0, 0, 0.6), 0 0 0 1px #2E2E36',
        'modal':        '0 20px 50px -10px rgba(0, 0, 0, 0.8), 0 0 0 1px #2A2A32',
        'glow-primary': '0 0 25px -5px rgba(99, 102, 241, 0.35)',
        'glow-electric':'0 0 25px -5px rgba(79, 70, 229, 0.4)',
        'glow-ai':      '0 0 30px -5px rgba(124, 58, 237, 0.35)',
        'glow-score':   '0 0 20px -5px rgba(16, 185, 129, 0.35)',
        'glow-active':  '0 0 16px -2px rgba(99, 102, 241, 0.25)',
      },

      backgroundImage: {
        'gradient-radial':       'radial-gradient(var(--tw-gradient-stops))',
        'gradient-subtle-glow':  'radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
        'gradient-ai-badge':     'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(124, 58, 237, 0.15) 100%)',
        'gradient-cta':          'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
        'gradient-cta-hover':    'linear-gradient(135deg, #4338CA 0%, #6D28D9 100%)',
      },

      animation: {
        'pulse-subtle':   'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'marquee':        'marquee 30s linear infinite',
        'marquee-reverse':'marquee-reverse 30s linear infinite',
        'laser-sweep':    'laserSweep 3s ease-in-out infinite',
        'float-1':        'orbFloat1 6s ease-in-out infinite',
        'float-2':        'orbFloat2 7s ease-in-out infinite',
        'float-3':        'orbFloat3 8s ease-in-out infinite',
        'float-4':        'orbFloat4 9s ease-in-out infinite',
        'spin-slow':      'spin 40s linear infinite',
        'shimmer':        'shimmer 3s linear infinite',
        'count-up':       'countUp 0.6s ease-out forwards',
        'waveform':       'waveform 1.2s ease-in-out infinite',
        'scan':           'scan 2.5s linear infinite',
      },

      keyframes: {
        marquee: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%':   { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0)' },
        },
        laserSweep: {
          '0%, 100%': { top: '0px', opacity: '1' },
          '50%':      { top: '160px', opacity: '0.8' },
        },
        scan: {
          '0%':   { top: '-4px', opacity: '0' },
          '10%':  { opacity: '1' },
          '90%':  { opacity: '1' },
          '100%': { top: '100%', opacity: '0' },
        },
        orbFloat1: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        orbFloat2: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-18px)' },
        },
        orbFloat3: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        orbFloat4: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-15px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        waveform: {
          '0%, 100%': { transform: 'scaleY(0.4)' },
          '50%':      { transform: 'scaleY(1)' },
        },
      },
    },
  },
  plugins: [],
}
