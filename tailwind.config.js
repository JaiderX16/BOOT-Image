// Tokens de theme.css; color-mix habilita modificadores de opacidad (bg-signal-info/20), que Tailwind 3 ignora sobre var().
const token = (name) => ({ opacityValue }) =>
  opacityValue === undefined || typeof opacityValue !== 'string' || opacityValue.startsWith('var(--tw-')
    ? `var(--${name})`
    : `color-mix(in srgb, var(--${name}) calc(${opacityValue} * 100%), transparent)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        'ui-field': token('ui-field'),
        'canvas-bg': token('canvas-bg'),
        'glass-bg': token('glass-bg'),
        'glass-bg-strong': token('glass-bg-strong'),
        'glass-layer-1': token('glass-layer-1'),
        'glass-layer-2': token('glass-layer-2'),
        'glass-layer-3': token('glass-layer-3'),
        'glass-layer-4': token('glass-layer-4'),
        'glass-layer-5': token('glass-layer-5'),
        'glass-border': token('glass-border'),
        'glass-border-strong': token('glass-border-strong'),
        'border-subtle': token('border-subtle'),
        'border-field': token('border-field'),
        'ui-inset': token('ui-inset'),
        'ui-hover': token('ui-hover'),
        'ui-pressed': token('ui-pressed'),
        'ui-surface-btn': token('ui-surface-btn'),
        'ui-anchor': token('ui-anchor'),
        'surface-1': token('surface-1'),
        'surface-2': token('surface-2'),
        'surface-3': token('surface-3'),
        'text-primary': token('text-primary'),
        'text-secondary': token('text-secondary'),
        'text-tertiary': token('text-tertiary'),
        'focus-ring': token('focus-ring'),

        // 🍎 Apple System Colors (SwiftUI API)
        'apple-red': token('apple-red'),
        'apple-orange': token('apple-orange'),
        'apple-yellow': token('apple-yellow'),
        'apple-green': token('apple-green'),
        'apple-mint': token('apple-mint'),
        'apple-teal': token('apple-teal'),
        'apple-cyan': token('apple-cyan'),
        'apple-blue': token('apple-blue'),
        'apple-indigo': token('apple-indigo'),
        'apple-purple': token('apple-purple'),
        'apple-pink': token('apple-pink'),
        'apple-brown': token('apple-brown'),

        // Señales y Botones
        'signal-info': token('signal-info'),
        'signal-success': token('signal-success'),
        'signal-warning': token('signal-warning'),
        'signal-danger': token('signal-danger'),
        'signal-cyan': token('signal-cyan'),
        'btn-primary': token('btn-primary-bg'),
      },
      boxShadow: {
        'glass': 'var(--glass-shadow)',
        'glass-card': 'var(--glass-card-shadow)',
        'layer-1': 'var(--glass-layer-1-shadow)',
        'layer-2': 'var(--glass-layer-2-shadow)',
        'layer-3': 'var(--glass-layer-3-shadow)',
        'layer-4': 'var(--glass-layer-4-shadow)',
        'layer-5': 'var(--glass-layer-5-shadow)',
      },
      backdropBlur: {
        'glass': 'var(--glass-blur)',
      },
      fontSize: {
        // ── Escala semántica ──────────────────────────────────────────
        // Usar estos tokens en lugar de text-[Npx] hardcodeados
        'display':    ['2.25rem',  { lineHeight: '1',    letterSpacing: '-0.03em', fontWeight: '600' }], // 36px
        'title':      ['1.875rem', { lineHeight: '1.15', letterSpacing: '-0.025em', fontWeight: '600' }], // 30px
        'heading':    ['1.5rem',   { lineHeight: '1.2',  letterSpacing: '-0.02em',  fontWeight: '600' }], // 24px
        'subheading': ['1.25rem',  { lineHeight: '1.3',  letterSpacing: '-0.015em', fontWeight: '600' }], // 20px
        'body':       ['0.9375rem',{ lineHeight: '1.625',letterSpacing: '0',        fontWeight: '400' }], // 15px
        'label':      ['0.75rem',  { lineHeight: '1',    letterSpacing: '0.05em',   fontWeight: '600' }], // 12px
        'caption':    ['0.625rem', { lineHeight: '1',    letterSpacing: '0.08em',   fontWeight: '500' }], // 10px
      },
    },
  },
  plugins: [],
};
