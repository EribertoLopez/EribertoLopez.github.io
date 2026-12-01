// Checks that the landing fills exactly one screen (ROB-139).
//
// For each size and theme it opens `/` and fails if:
//   - the page scrolls vertically or horizontally (scrollHeight / scrollWidth beyond the viewport),
//   - anything inside the landing is clipped (the section's content is taller than the section),
//   - a link or button on the landing sits outside the viewport or under the bottom bar,
//   - a link or button is smaller than 44x44.
//
// Usage (with the site running, e.g. `npm run build && npx serve out` or `npm run dev`):
//   node scripts/check-landing-fit.mjs [baseUrl]      default http://localhost:3000
// Needs Playwright with Chromium. It is not a project dependency yet (ROB-156 adds the test setup),
// so install it where Node can find it, e.g. `npm i -g playwright && npx playwright install chromium`
// and run with NODE_PATH="$(npm root -g)".
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
let chromium
try {
  ;({ chromium } = require('playwright'))
} catch {
  console.error('Playwright not found. See the usage notes at the top of this file.')
  process.exit(2)
}

const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
const SIZES = [
  [1440, 900],
  [1024, 768],
  [390, 844],
  [360, 740],
]
const THEMES = ['dark', 'light']

const browser = await chromium.launch()
let failures = 0

for (const [width, height] of SIZES) {
  for (const theme of THEMES) {
    const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme })
    await ctx.addInitScript((t) => {
      try {
        localStorage.setItem('theme', t)
      } catch {}
    }, theme)
    const page = await ctx.newPage()
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)

    const r = await page.evaluate(() => {
      const doc = document.documentElement
      const section = document.querySelector('#main section[aria-labelledby="h-home"]')
      const bar = [...document.querySelectorAll('nav')].find((n) => n.offsetParent && n.getBoundingClientRect().top > innerHeight / 2)
      const floor = bar ? bar.getBoundingClientRect().top : innerHeight
      const controls = section
        ? [...section.querySelectorAll('a, button')]
            .filter((el) => el.offsetParent !== null)
            .map((el) => {
              const b = el.getBoundingClientRect()
              return { name: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40), top: b.top, bottom: b.bottom, left: b.left, right: b.right, w: b.width, h: b.height }
            })
        : []
      return {
        found: !!section,
        scrollH: doc.scrollHeight,
        scrollW: doc.scrollWidth,
        innerH: innerHeight,
        innerW: innerWidth,
        clipped: section ? section.scrollHeight - section.clientHeight : 0,
        floor,
        controls,
      }
    })

    const problems = []
    if (!r.found) problems.push('landing section not found')
    if (r.scrollH > r.innerH) problems.push(`scrolls vertically (scrollHeight ${r.scrollH} > ${r.innerH})`)
    if (r.scrollW > r.innerW) problems.push(`scrolls horizontally (scrollWidth ${r.scrollW} > ${r.innerW})`)
    if (r.clipped > 0) problems.push(`landing content clipped by ${r.clipped}px`)
    if (!r.controls.length) problems.push('no links or buttons found')
    for (const c of r.controls) {
      if (c.top < 0 || c.left < 0 || c.right > r.innerW + 0.5 || c.bottom > r.floor + 0.5) problems.push(`"${c.name}" is off screen or under the bottom bar`)
      if (c.w < 44 || c.h < 44) problems.push(`"${c.name}" is ${Math.round(c.w)}x${Math.round(c.h)}, under 44x44`)
    }

    const label = `${width}x${height} ${theme}`.padEnd(15)
    if (problems.length) {
      failures++
      console.log(`FAIL ${label} ${problems.join('; ')}`)
    } else {
      console.log(`ok   ${label} scrollHeight ${r.scrollH} = viewport ${r.innerH}, scrollWidth ${r.scrollW}, ${r.controls.length} controls in view and >= 44px`)
    }
    await ctx.close()
  }
}

await browser.close()
process.exit(failures ? 1 : 0)
