import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './data/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: '#101214',
          surface: '#19212A',
          paper: '#F3F8F8',
          cardLight: '#FFFFFF',
          crimson: '#B0242F',
          leaf: '#3FAE55',
          amber: '#FFA726',
          aqua: '#29A3DC',
          textDark: '#101214',
          textLight: '#F4F1EA',
        },
      },
      fontFamily: {
        display: ['var(--font-sora)', 'sans-serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
        ml: ['var(--font-noto-ml)', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 24px rgba(255, 167, 38, 0.35)',
        'neon-strong': '0 0 35px rgba(255, 167, 38, 0.55)',
        aquaGlow: '0 0 25px rgba(41, 163, 220, 0.3)',
        card: '0 10px 30px -5px rgba(16, 18, 20, 0.05)',
        cardHover: '0 20px 40px -10px rgba(16, 18, 20, 0.12)',
        darkCard: '0 10px 30px -5px rgba(0, 0, 0, 0.5)',
      },
      borderRadius: {
        '2xl': '20px',
        '3xl': '28px',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        drift: {
          '0%, 100%': { transform: 'translateX(0px)' },
          '50%': { transform: 'translateX(6px)' },
        },
        pulseSlow: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.04)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        drift: 'drift 4s ease-in-out infinite',
        pulseSlow: 'pulseSlow 3s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
