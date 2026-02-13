import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/blocks/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        sm: '750px',
        lg: '1000px',
        xl: '1600px',
      },
      fontFamily: {
        sans: ['Pretendard', 'sans-serif'],
      },
      fontSize: {
        '2xl': ['1.5rem', { lineHeight: '1.875rem' }], // (24px/30px)
        xl: ['1.25rem', { lineHeight: '1.625rem' }], // (20px/26px)
        base: ['1rem', { lineHeight: '1.5rem' }], // (16px/24px)
        sm: ['0.875rem', { lineHeight: '1.375rem' }], // (14px/22px)
        xs: ['0.8125rem', { lineHeight: '1.125rem' }], // (13px/18px)
        xxs: ['0.75rem', { lineHeight: '1.125rem' }], // (12px/18px)
      },
      colors: {
        'zinc-350': '#cccccc',
        'gray-10': '#F7F7F7',
        'gray-20': '#cccccc',
        'gray-30': '#B2B2B2',
        'gray-40': '#888888',
        'gray-50': '#666666',
        'gray-60': '#2D2D2D',
        'red-566': '#FF2E2E',
        'orange-550': '#FF5C00',
        'kakao-1': '#3C1E1E',
      },
      spacing: {
        '30': '7.5rem',
      },
      boxShadow: {
        dropdown: '0 4px 10px 2px rgba(0, 0, 0, 0.05)',
      },
    },
  },
  plugins: [
    require('tailwindcss-react-aria-components'),
    require('tailwind-scrollbar-hide'),
    require('@tailwindcss/typography'),
  ],
};
export default config;
