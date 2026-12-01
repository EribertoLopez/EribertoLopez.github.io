/** @type {import('tailwindcss').Config} */
// Noir seafoam v2 theme. Colours come from CSS variables in styles/tokens.css,
// so dark and light switch with the data-theme attribute set by next-themes.
const v = (name) => `var(--${name})`

module.exports = {
  content: ['./components/**/*.tsx', './pages/**/*.tsx', './providers/**/*.tsx'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        ground: v('ground'),
        side: v('side'),
        surface: v('surface'),
        raise: v('raise'),
        inset: v('inset'),
        text: v('text'),
        muted: v('muted'),
        line: v('line'),
        'line-strong': v('line-strong'),
        sea: {
          DEFAULT: v('sea'),
          ink: v('sea-ink'),
          text: v('sea-text'),
        },
        gold: {
          DEFAULT: v('gold'),
          text: v('gold-text'),
        },
        focus: v('focus'),
        tile: v('tile'),
        scrim: v('scrim'),
        cover: {
          fg: v('cover-fg'),
          sea: v('cover-sea'),
          gold: v('cover-gold'),
          floor: v('cover-floor'),
        },
        qr: {
          fg: v('qr-fg'),
          bg: v('qr-bg'),
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-text)', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SF Mono', 'Menlo', 'monospace'],
      },
      fontSize: {
        // 17px body, 16px buttons, 12-13px mono hints
        body: ['17px', '1.5'],
        button: ['16px', '1'],
        hint: ['12.5px', '1.45'],
        '5xl': '2.5rem',
        '6xl': '2.75rem',
        '7xl': '4.5rem',
        '8xl': '6.25rem',
      },
      spacing: {
        // design steps 8/12/16/24/32 are Tailwind's 2/3/4/6/8
        dock: v('dock-w'),
        tab: v('tab-h'),
        tap: '44px',
      },
      minHeight: { tap: '44px' },
      minWidth: { tap: '44px' },
      borderRadius: { DEFAULT: v('radius') },
      boxShadow: { sheet: v('shadow') },
      transitionTimingFunction: { noir: v('ease') },
      // Legacy sizes still used by the old blog components; remove with them.
      letterSpacing: { tighter: '-.04em' },
      lineHeight: { tight: 1.2 },
    },
  },
  plugins: [],
}
