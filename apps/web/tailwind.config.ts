import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#0B0C0E',
        surface: '#141517',
        'surface-raised': '#1C1E21',
        'border-subtle': '#26282C',
        'border-default': '#33363A',
        'text-primary': '#EDEDEF',
        'text-secondary': '#A0A3A8',
        'text-muted': '#6B6E73',
        'accent-primary': '#5B8CFF',
        'accent-primary-hover': '#7BA0FF',
        'accent-success': '#3DD68C',
        'accent-warning': '#E8B339',
        'accent-error': '#E85B5B',
        'accent-info': '#4FB3D9',
      },
      fontFamily: {
        sans: ['Geist Sans', 'IBM Plex Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Berkeley Mono', 'monospace'],
      },
      borderRadius: {
        button: '6px',
        card: '10px',
        modal: '12px',
        chat: '8px',
      },
    },
  },
  plugins: [],
};
export default config;
