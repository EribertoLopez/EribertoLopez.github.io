// Accessibility checks on the static export (ROB-157).
//
// 1. axe-core scan (WCAG 2.0/2.1 A and AA rules) of every view at 390x844 and 1440x900 in dark and
//    light, plus the Ask panel and both Share tabs open. Fails on any "serious" or "critical" issue.
//    axe measures colour contrast on the rendered page, so this covers the 4.5:1 rule too.
// 2. Keyboard: tabs through each view (and into Ask and Share) and fails if a focused element has no
//    visible focus style (no outline and no box-shadow), or if focus ends up on something hidden.
// 3. Reduced motion: with prefers-reduced-motion: reduce, fails if anything still animates or
//    transitions for longer than 10ms, including while Ask and Share open.
//
// Usage: npm run build && npm run check:a11y
import { createRequire } from 'node:module'
import { chromium } from 'playwright-core'
import { serveOut } from './lib/serve-out.mjs'

const require = createRequire(import.meta.url)
const axePath = require.resolve('axe-core/axe.min.js')

const VIEWS = ['/', '/writing', '/projects', '/resume', '/writing/running-10-agent-ai-org', '/projects/acrylic-pour-painting']
const SIZES = [
  [390, 844],
  [1440, 900],
]
const THEMES = ['dark', 'light']
const ASK = 'section[role="dialog"][aria-labelledby="ask-title"]'

const { base, close } = await serveOut()
const browser = await chromium.launch()
let failures = 0
const report = (ok, label, detail) => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label.padEnd(44)} ${detail}`)
}

async function open(width, height, theme, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme, deviceScaleFactor: 1, ...extra })
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem('theme', t)
    } catch {}
  }, theme)
  return { ctx, page: await ctx.newPage() }
}

async function openOverlay(page, which) {
  const name = which === 'ask' ? /^Ask/i : /^Share/i
  await page.getByRole('button', { name }).filter({ visible: true }).first().click()
  await page.locator(which === 'ask' ? `${ASK}[data-open="true"]` : '#share[data-open="true"]').waitFor()
  await page.waitForTimeout(400) // let the open transition finish before measuring colours
}

async function axe(page) {
  await page.addScriptTag({ path: axePath })
  return page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })
    return r.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(', ')}`)
  })
}

// 1. axe scan
for (const [width, height] of SIZES) {
  for (const theme of THEMES) {
    for (const path of VIEWS) {
      const { ctx, page } = await open(width, height, theme)
      await page.goto(base + path, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      const v = await axe(page)
      report(!v.length, `axe ${path} ${width} ${theme}`, v.join(' | ') || 'no serious or critical issues')
      await ctx.close()
    }
    for (const state of ['ask', 'share-site', 'share-contact']) {
      const { ctx, page } = await open(width, height, theme)
      await page.goto(base + '/', { waitUntil: 'networkidle' })
      await openOverlay(page, state === 'ask' ? 'ask' : 'share')
      if (state === 'share-contact') {
        await page.getByRole('button', { name: 'Add my contact', exact: true }).click()
        await page.waitForTimeout(200)
      }
      const v = await axe(page)
      report(!v.length, `axe [${state} open] ${width} ${theme}`, v.join(' | ') || 'no serious or critical issues')
      await ctx.close()
    }
  }
}

// 2. keyboard: every Tab stop is visible and shows a focus style
async function tabWalk(page, max) {
  const stops = []
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab')
    const s = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const cs = getComputedStyle(el)
      const b = el.getBoundingClientRect()
      const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0
      const shadow = cs.boxShadow && cs.boxShadow !== 'none'
      return {
        name: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 30),
        styled: outline || shadow,
        visible: b.width > 0 && b.height > 0 && cs.visibility !== 'hidden',
        key: el.outerHTML.slice(0, 120),
      }
    })
    if (!s) break
    if (stops.length && stops[0].key === s.key) break // wrapped around
    stops.push(s)
  }
  return stops
}

for (const [width, height] of SIZES) {
  for (const path of VIEWS) {
    const { ctx, page } = await open(width, height, 'dark')
    await page.goto(base + path, { waitUntil: 'networkidle' })
    const stops = await tabWalk(page, 80)
    const bad = stops.filter((s) => !s.styled || !s.visible).map((s) => `"${s.name}"${s.visible ? ' no focus style' : ' hidden'}`)
    report(!bad.length && stops.length > 0, `keyboard ${path} ${width}`, bad.join(', ') || `${stops.length} Tab stops, all visible with a focus style`)
    await ctx.close()
  }
  for (const which of ['ask', 'share']) {
    const { ctx, page } = await open(width, height, 'dark')
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await openOverlay(page, which)
    const stops = await tabWalk(page, 30)
    const inside = await page.evaluate((sel) => !!document.activeElement?.closest(sel), which === 'ask' ? ASK : '#share')
    const bad = stops.filter((s) => !s.styled || !s.visible).map((s) => `"${s.name}"${s.visible ? ' no focus style' : ' hidden'}`)
    if (!inside) bad.push('focus left the dialog')
    report(!bad.length, `keyboard [${which} open] ${width}`, bad.join(', ') || `${stops.length} Tab stops, focus stays in the dialog`)
    await ctx.close()
  }
}

// 3. reduced motion
const moving = () =>
  [...document.querySelectorAll('*')]
    .map((el) => {
      const cs = getComputedStyle(el)
      const max = (v) => Math.max(...v.split(',').map((s) => (s.trim().endsWith('ms') ? parseFloat(s) : parseFloat(s) * 1000)))
      const t = max(cs.transitionDuration)
      const a = cs.animationName !== 'none' ? max(cs.animationDuration) : 0
      return t > 10 || a > 10 ? `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} ${Math.max(t, a)}ms` : null
    })
    .filter(Boolean)
for (const [width, height] of SIZES) {
  for (const path of VIEWS) {
    const { ctx, page } = await open(width, height, 'dark', { reducedMotion: 'reduce' })
    await page.goto(base + path, { waitUntil: 'networkidle' })
    const m = await page.evaluate(moving)
    report(!m.length, `reduced motion ${path} ${width}`, m.slice(0, 4).join(', ') || 'nothing animates')
    await ctx.close()
  }
  for (const which of ['ask', 'share']) {
    const { ctx, page } = await open(width, height, 'dark', { reducedMotion: 'reduce' })
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await openOverlay(page, which)
    const m = await page.evaluate(moving)
    report(!m.length, `reduced motion [${which} open] ${width}`, m.slice(0, 4).join(', ') || 'nothing animates')
    await ctx.close()
  }
}

await browser.close()
close()
if (failures) {
  console.error(`${failures} accessibility check(s) failed.`)
  process.exit(1)
}
console.log('All accessibility checks passed.')
