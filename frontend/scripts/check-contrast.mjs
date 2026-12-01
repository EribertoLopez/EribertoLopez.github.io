// Checks the WCAG contrast of the Noir seafoam text/background pairs in styles/tokens.css.
// Usage: node scripts/check-contrast.mjs   (exits 1 if any pair is under 4.5:1)
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8')

function block(selector) {
  const start = css.indexOf(selector + ' {')
  const body = css.slice(start, css.indexOf('}', start))
  const vars = {}
  for (const m of body.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/gi)) vars[m[1]] = m[2]
  return vars
}

const dark = block(':root')
const light = { ...dark, ...block(":root[data-theme='light']") }

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = c.map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

// [foreground, background] pairs from the design reference.
const pairs = [
  ['text', 'ground'], ['text', 'surface'], ['text', 'raise'], ['text', 'tile'], ['text', 'side'],
  ['muted', 'ground'], ['muted', 'surface'], ['muted', 'raise'], ['muted', 'side'],
  ['sea-text', 'ground'], ['sea-text', 'surface'], ['sea-text', 'raise'], ['sea-text', 'side'], ['sea-text', 'tile'],
  ['sea-ink', 'sea'],
  ['gold-text', 'ground'], ['gold-text', 'surface'],
]
const fixed = [['cover-fg', 'cover-floor'], ['cover-sea', 'cover-floor'], ['cover-gold', 'cover-floor'], ['qr-fg', 'qr-bg']]

let fail = 0
for (const [name, theme] of [['dark', dark], ['light', light]]) {
  console.log(`\n${name}`)
  for (const [fg, bg] of name === 'dark' ? [...pairs, ...fixed] : pairs) {
    const r = ratio(theme[fg], theme[bg])
    const ok = r >= 4.5
    if (!ok) fail++
    console.log(`  ${ok ? 'pass' : 'FAIL'}  ${fg.padEnd(10)} on ${bg.padEnd(11)} ${r.toFixed(1)}:1`)
  }
}
console.log(fail ? `\n${fail} pair(s) under 4.5:1` : '\nAll pairs pass 4.5:1')
process.exit(fail ? 1 : 0)
