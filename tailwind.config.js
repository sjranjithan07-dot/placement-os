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
        // ── CAPGEMINI MIDNIGHT NAVY SURFACE TOKENS (Matching Public View Page) ──
        'surface-container-lowest': '#03060c',
        'surface-container-low':    '#050a14',
        'surface-container':        '#070d18',
        'surface-container-high':   '#0b1528',
        'surface-container-highest':'#101e38',
        'surface-variant':          '#0b1528',
        'surface-dim':              '#050811',
        'surface-bright':           '#142442',
        'surface':                  '#0b1528',
        'on-surface':               '#ffffff',
        'on-surface-variant':       '#94a3b8',
        'inverse-surface':          '#f8fafc',
        'inverse-on-surface':       '#0f172a',
        'outline':                  'rgba(255, 255, 255, 0.1)',
        'outline-variant':          'rgba(255, 255, 255, 0.06)',

        // Primary — Capgemini Royal Blue
        'primary':                  '#0070ad',
        'on-primary':               '#ffffff',
        'primary-container':        '#005a8c',
        'on-primary-container':     '#e0f2fe',
        'primary-fixed':            '#0070ad',
        'primary-fixed-dim':        '#005a8c',
        'on-primary-fixed':         '#ffffff',
        'on-primary-fixed-variant': '#bae6fd',
        'inverse-primary':          '#00c2ff',

        // Secondary — Capgemini Cyan
        'secondary':                '#00c2ff',
        'on-secondary':             '#071326',
        'secondary-container':      '#008abf',
        'on-secondary-container':   '#ffffff',
        'secondary-fixed':          '#00c2ff',
        'secondary-fixed-dim':      '#00a0d6',
        'on-secondary-fixed':       '#071326',
        'on-secondary-fixed-variant':'#cffafe',

        // Tertiary
        'tertiary':                 '#38bdf8',
        'on-tertiary':              '#071326',
        'tertiary-container':       '#0284c7',
        'on-tertiary-container':    '#f0f9ff',
        'tertiary-fixed':           '#38bdf8',
        'tertiary-fixed-dim':       '#0284c7',
        'on-tertiary-fixed':        '#071326',
        'on-tertiary-fixed-variant':'#e0f2fe',

        // Error
        'error':                    '#f43f5e',
        'on-error':                 '#ffffff',
        'error-container':          '#9f1239',
        'on-error-container':       '#ffe4e6',

        // Background / Surface
        'background':               '#050811',
        'on-background':            '#ffffff',
        'surface-tint':             '#0070ad',

        // ── CAPGEMINI DESIGN TOKENS (Dark Mode) ──
        'bg-base': '#050811',
        'card': {
          DEFAULT: '#0b1528',
          hover: '#101e38',
          active: '#142544',
        },
        'border-col': {
          DEFAULT: 'rgba(255, 255, 255, 0.1)',
          subtle: 'rgba(255, 255, 255, 0.06)',
          focus: '#0070ad',
          highlight: '#00c2ff',
        },
        'text-col': {
          primary: '#ffffff',
          secondary: '#cbd5e1',
          muted: '#94a3b8',
          subtle: '#64748b',
        },
        'primary-brand': {
          50:  '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#00c2ff',
          500: '#0070ad',
          600: '#005a8c',
          700: '#004870',
          800: '#003754',
          900: '#00263a',
          DEFAULT: '#0070ad',
          electric: '#0070ad',
          violet: '#0070ad',
          cyan: '#00c2ff',
        },
        'accent': {
          emerald: '#10B981',
          amber:   '#F59E0B',
          rose:    '#F43F5E',
          sky:     '#00C2FF',
          purple:  '#0070AD',
        },
        'status': {
          success: '#10B981',
          warning: '#F59E0B',
          error:   '#EF4444',
          info:    '#0070AD',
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
        'card-subtle':  '0 1px 2px 0 rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        'card-hover':   '0 4px 20px -2px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(0, 194, 255, 0.3)',
        'modal':        '0 20px 50px -10px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.12)',
        'glow-primary': '0 0 25px -5px rgba(0, 112, 173, 0.45)',
        'glow-electric':'0 0 25px -5px rgba(0, 194, 255, 0.4)',
        'glow-ai':      '0 0 30px -5px rgba(0, 194, 255, 0.45)',
        'glow-score':   '0 0 20px -5px rgba(16, 185, 129, 0.35)',
        'glow-active':  '0 0 16px -2px rgba(0, 194, 255, 0.35)',
      },

      backgroundImage: {
        'gradient-radial':       'radial-gradient(var(--tw-gradient-stops))',
        'gradient-subtle-glow':  'radial-gradient(circle at 50% 0%, rgba(0, 194, 255, 0.12) 0%, transparent 70%)',
        'gradient-ai-badge':     'linear-gradient(135deg, rgba(0, 112, 173, 0.2) 0%, rgba(0, 194, 255, 0.2) 100%)',
        'gradient-cta':          'linear-gradient(135deg, #0070ad 0%, #005a8c 100%)',
        'gradient-cta-hover':    'linear-gradient(135deg, #005a8c 0%, #004870 100%)',
      },

      animation: {
        'pulse-subtle':   'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'marquee':        'marquee 65s linear infinite',
        'marquee-reverse':'marquee-reverse 65s linear infinite',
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
