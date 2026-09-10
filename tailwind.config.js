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
        // Placement OS Base Theme
        background: '#050505',
        surface: {
          DEFAULT: '#0B0B0D',
          hover: '#131317',
          subtle: '#0E0E11',
        },
        card: {
          DEFAULT: '#111114',
          hover: '#16161B',
          active: '#1A1A22',
        },
        border: {
          DEFAULT: '#222228',
          subtle: '#1A1A20',
          focus: '#4F46E5',
          highlight: '#3B82F6',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#8E8EA0',
          muted: '#636375',
          subtle: '#4B4B5A',
        },
        // Electric Blue / Violet Primary Spectrum
        primary: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1', // Primary Electric Violet
          600: '#4F46E5', // Primary Brand Electric Indigo
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
          DEFAULT: '#6366F1',
          electric: '#4F46E5',
          violet: '#7C3AED',
          cyan: '#06B6D4',
        },
        // Functional Accents (Restrained for Indicators / Badges)
        accent: {
          emerald: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
          sky: '#0284C7',
          purple: '#8B5CF6',
        },
        status: {
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#3B82F6',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'Fira Code',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '0.875rem' }], // 11px
        'xs': ['0.75rem', { lineHeight: '1rem' }],        // 12px
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],    // 14px
        'base': ['1rem', { lineHeight: '1.5rem' }],       // 16px
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],    // 18px
        'xl': ['1.25rem', { lineHeight: '1.875rem' }],    // 20px
        '2xl': ['1.5rem', { lineHeight: '2rem' }],        // 24px
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],   // 30px
        '4xl': ['2.25rem', { lineHeight: '2.75rem' }],    // 36px
        '5xl': ['3rem', { lineHeight: '3.5rem' }],        // 48px
      },
      borderRadius: {
        'xs': '4px',
        'sm': '6px',
        'DEFAULT': '8px',
        'md': '10px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '20px',
        '3xl': '24px',
      },
      boxShadow: {
        'card-subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.4), 0 0 0 1px #222228',
        'card-hover': '0 4px 20px -2px rgba(0, 0, 0, 0.6), 0 0 0 1px #2E2E36',
        'modal': '0 20px 50px -10px rgba(0, 0, 0, 0.8), 0 0 0 1px #2A2A32',
        // Targeted glows: ONLY for AI insights, scores, active states, important CTAs
        'glow-primary': '0 0 25px -5px rgba(99, 102, 241, 0.35)',
        'glow-electric': '0 0 25px -5px rgba(79, 70, 229, 0.4)',
        'glow-ai': '0 0 30px -5px rgba(124, 58, 237, 0.35)',
        'glow-score': '0 0 20px -5px rgba(16, 185, 129, 0.35)',
        'glow-active': '0 0 16px -2px rgba(99, 102, 241, 0.25)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-subtle-glow': 'radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
        'gradient-ai-badge': 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(124, 58, 237, 0.15) 100%)',
        'gradient-cta': 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
        'gradient-cta-hover': 'linear-gradient(135deg, #4338CA 0%, #6D28D9 100%)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
