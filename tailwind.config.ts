import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dark Mode (Primary)
        background: {
          DEFAULT: '#0A0A0B',
          surface: '#141416',
          'surface-hover': '#1C1C1F',
        },
        border: {
          DEFAULT: '#2A2A2E',
          focus: '#3B3B40',
        },
        // Accent Colors
        primary: {
          DEFAULT: '#6366F1',
          hover: '#818CF8',
        },
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
        // Text
        text: {
          primary: '#FAFAFA',
          secondary: '#A1A1AA',
          muted: '#71717A',
        },
        // Marker Colors
        marker: {
          pink: '#F472B6',
          sky: '#38BDF8',
          lime: '#A3E635',
          orange: '#FB923C',
          purple: '#C084FC',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'hero': ['72px', { lineHeight: '1', letterSpacing: '-0.02em', fontWeight: '800' }],
        'page-title': ['24px', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '600' }],
        'section-header': ['16px', { lineHeight: '1.5', letterSpacing: '0', fontWeight: '600' }],
        'body': ['14px', { lineHeight: '1.5', letterSpacing: '0', fontWeight: '400' }],
        'caption': ['12px', { lineHeight: '1.4', letterSpacing: '0.01em', fontWeight: '400' }],
        'label': ['11px', { lineHeight: '1.4', letterSpacing: '0.02em', fontWeight: '500' }],
      },
      borderRadius: {
        'lg': '16px',
        'md': '12px',
        'sm': '8px',
        'xs': '4px',
      },
      boxShadow: {
        'glow-primary': '0 0 40px rgba(99, 102, 241, 0.1)',
        'glow-primary-strong': '0 4px 20px rgba(99, 102, 241, 0.4)',
        'focus-primary': '0 0 0 3px rgba(99, 102, 241, 0.2)',
        'focus-marker': '0 0 0 3px rgba(99, 102, 241, 0.3)',
      },
      animation: {
        'countUp': 'countUp 0.5s ease-out',
        'slideUp': 'slideUp 0.3s ease-out',
        'fadeIn': 'fadeIn 0.2s ease-out',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
      keyframes: {
        countUp: {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          'from': { opacity: '0', transform: 'translateY(10px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(99, 102, 241, 0.4)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
