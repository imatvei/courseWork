/** @type {import('tailwindcss').Config} */

// Все цветовые шкалы приложения завязаны на CSS-переменные.
// Благодаря этому темы (Warm Paper, Forest, Midnight) и акценты
// (Graphite, Ocean Blue, Copper) переключаются без правки компонентов.
const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const themed = (name) =>
  Object.fromEntries(
    shades.map((shade) => [shade, `rgb(var(--${name}-${shade}) / <alpha-value>)`]),
  )

export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Основной акцент. Значения задаются в index.css для каждой темы.
        brand: themed('brand'),
        // Исторические классы indigo-* используются как синоним brand-*.
        indigo: themed('brand'),
        // Вторичный акцент: градиенты, AI-подсветка, декоративные элементы.
        violet: themed('brand2'),
        purple: themed('brand2'),
        fuchsia: themed('brand2'),
        // Нейтральная шкала (slate/gray/ink — один и тот же набор токенов).
        slate: themed('slate'),
        gray: themed('slate'),
        ink: themed('slate'),
        // Семантические поверхности и текст.
        page: 'rgb(var(--page) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        'surface-2': 'rgb(var(--surface-2) / <alpha-value>)',
        'surface-3': 'rgb(var(--surface-3) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        'line-soft': 'rgb(var(--line-soft) / <alpha-value>)',
        fg: 'rgb(var(--fg) / <alpha-value>)',
        'fg-muted': 'rgb(var(--fg-muted) / <alpha-value>)',
        'fg-subtle': 'rgb(var(--fg-subtle) / <alpha-value>)',
        sidebar: 'rgb(var(--sidebar) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.12)',
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -16px rgba(15, 23, 42, 0.18)',
        lift: '0 2px 4px rgba(15, 23, 42, 0.04), 0 20px 44px -20px rgba(15, 23, 42, 0.28)',
        glow: '0 10px 30px -10px rgb(var(--brand-600) / 0.55)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      backgroundImage: {
        'brand-gradient': 'var(--brand-gradient)',
        'brand-soft': 'var(--brand-soft)',
        'hero-mesh': 'var(--hero-mesh)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s ease-out both',
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 1.8s linear infinite',
      },
    },
  },
  plugins: [],
}
