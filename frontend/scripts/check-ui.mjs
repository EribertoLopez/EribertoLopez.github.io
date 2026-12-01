// Smoke and visual checks on the static export (ROB-156).
//
// For every view (/, /writing, /projects, /resume, one post, one project) at 390x844, 1024x768 and
// 1440x900, in dark and light, it opens the page and fails if:
//   - the page throws a JavaScript error or logs a console error,
//   - the theme did not apply (html[data-theme] differs from the requested theme),
//   - the page scrolls horizontally,
//   - the view has no <h1>, or more than one.
// It also checks the shell (the dock on desktop, the bottom bar on phone, Ask and Share open and
// close with Escape) and that every old URL lands on its new one.
// The landing one-screen fit and the QR decode have their own scripts (check:landing, verify:share).
//
// Usage: npm run build && npm run check:ui
//   SHOTS_DIR=dir   also save a full-page screenshot of each view, size and theme
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { serveOut } from './lib/serve-out.mjs'

const VIEWS = [
  ['home', '/'],
  ['writing', '/writing'],
  ['projects', '/projects'],
  ['resume', '/resume'],
  ['post', '/writing/running-10-agent-ai-org'],
  ['project', '/projects/acrylic-pour-painting'],
]
const SIZES = [
  [390, 844],
  [1024, 768],
  [1440, 900],
]
const THEMES = ['dark', 'light']
const REDIRECTS = [
  ['/latest', '/writing'],
  ['/ai', '/writing'],
  ['/contact', '/'],
  ['/mscs', '/resume'],
  ['/latest/running-10-agent-ai-org', '/writing/running-10-agent-ai-org'],
  ['/ai/running-10-agent-ai-org', '/writing/running-10-agent-ai-org'],
]

const { base, close } = await serveOut()
const shotsDir = process.env.SHOTS_DIR
if (shotsDir) await mkdir(shotsDir, { recursive: true })
const browser = await chromium.launch()
let failures = 0
const report = (ok, label, detail) => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label.padEnd(34)} ${detail}`)
}

async function open(width, height, theme) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme, deviceScaleFactor: 1 })
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem('theme', t)
    } catch {}
  }, theme)
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  return { ctx, page, errors }
}

// 1. every view, size and theme
for (const [name, path] of VIEWS) {
  for (const [width, height] of SIZES) {
    for (const theme of THEMES) {
      const { ctx, page, errors } = await open(width, height, theme)
      const res = await page.goto(base + path, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      const r = await page.evaluate(() => ({
        theme: document.documentElement.getAttribute('data-theme'),
        scrollW: document.documentElement.scrollWidth,
        h1: [...document.querySelectorAll('h1')].length,
      }))
      if (shotsDir) await page.screenshot({ path: join(shotsDir, `${name}-${width}-${theme}.png`), fullPage: true })
      const problems = []
      if (!res || res.status() !== 200) problems.push(`HTTP ${res?.status()}`)
      if (r.theme !== theme) problems.push(`theme is ${r.theme}`)
      if (r.scrollW > width) problems.push(`scrolls horizontally (scrollWidth ${r.scrollW})`)
      if (r.h1 !== 1) problems.push(`${r.h1} <h1> elements`)
      if (errors.length) problems.push(`errors: ${errors.join(' | ').slice(0, 200)}`)
      report(!problems.length, `${path} ${width}x${height} ${theme}`, problems.join('; ') || `scrollWidth ${r.scrollW}, one h1`)
      await ctx.close()
    }
  }
}

// 2. shell: dock on desktop, bottom bar on phone; Ask and Share open and close with Escape
for (const [width, height] of [
  [390, 844],
  [1440, 900],
]) {
  const { ctx, page, errors } = await open(width, height, 'dark')
  await page.goto(base + '/writing', { waitUntil: 'networkidle' })
  const nav = page.getByRole('navigation', { name: 'Sections' }).filter({ visible: true }).first()
  const problems = []
  const current = await nav.locator('[aria-current="page"]').count()
  if (current !== 1) problems.push(`${current} nav items marked current`)
  for (const [label, sel] of [
    ['Ask', 'section[role="dialog"][aria-labelledby="ask-title"]'],
    ['Share', '#share'],
  ]) {
    const btn = page.getByRole('button', { name: new RegExp(`^${label}`, 'i') }).filter({ visible: true }).first()
    if (!(await btn.count())) {
      problems.push(`no visible ${label} button`)
      continue
    }
    await btn.click()
    try {
      await page.locator(`${sel}[data-open="true"]`).waitFor({ timeout: 3000 })
    } catch {
      problems.push(`${label} did not open`)
      continue
    }
    await page.keyboard.press('Escape')
    try {
      await page.locator(`${sel}[data-open="true"]`).waitFor({ state: 'hidden', timeout: 3000 })
    } catch {
      problems.push(`${label} did not close on Escape`)
    }
  }
  if (errors.length) problems.push(`errors: ${errors.join(' | ').slice(0, 200)}`)
  report(!problems.length, `shell ${width}x${height}`, problems.join('; ') || 'one current item, Ask and Share open and close')
  await ctx.close()
}

// 3. old URLs land on the new ones (static redirect pages: meta refresh + router.replace)
{
  const { ctx, page } = await open(1440, 900, 'dark')
  for (const [from, to] of REDIRECTS) {
    await page.goto(base + from)
    let ok = true
    try {
      await page.waitForURL((u) => u.pathname.replace(/\/$/, '') === to.replace(/\/$/, '') || (to === '/' && u.pathname === '/'), { timeout: 5000 })
    } catch {
      ok = false
    }
    report(ok, `redirect ${from}`, ok ? `-> ${to}` : `stayed on ${new URL(page.url()).pathname}`)
  }
  await ctx.close()
}

// 4. link previews: each page has its own title, a description and an og:image that loads (ROB-158)
{
  const { ctx, page } = await open(1440, 900, 'dark')
  const titles = new Map()
  for (const [name, path] of VIEWS) {
    await page.goto(base + path, { waitUntil: 'domcontentloaded' })
    const m = await page.evaluate(() => {
      const get = (sel) => document.head.querySelector(sel)?.getAttribute('content') || null
      return {
        title: document.title,
        description: get('meta[name="description"]'),
        ogTitle: get('meta[property="og:title"]'),
        ogImage: get('meta[property="og:image"]'),
        ogUrl: get('meta[property="og:url"]'),
        card: get('meta[name="twitter:card"]'),
        ogImages: document.head.querySelectorAll('meta[property="og:image"]').length,
      }
    })
    const problems = []
    if (!m.title) problems.push('no title')
    if (titles.has(m.title)) problems.push(`same title as ${titles.get(m.title)}`)
    titles.set(m.title, path)
    if (!m.description) problems.push('no description')
    if (m.ogTitle !== m.title) problems.push('og:title differs from title')
    if (m.ogImages !== 1) problems.push(`${m.ogImages} og:image tags`)
    if (!m.ogImage?.startsWith('https://eribertolopez.com/')) problems.push(`og:image not absolute: ${m.ogImage}`)
    if (!m.ogUrl?.startsWith('https://eribertolopez.com/')) problems.push(`og:url: ${m.ogUrl}`)
    if (m.card !== 'summary_large_image') problems.push('no twitter card')
    if (m.ogImage) {
      const r = await page.request.get(base + new URL(m.ogImage).pathname)
      if (!r.ok() || !String(r.headers()['content-type']).startsWith('image/')) problems.push(`og:image does not load (${r.status()})`)
    }
    report(!problems.length, `preview ${path}`, problems.join('; ') || `"${m.title}" + ${new URL(m.ogImage).pathname}`)
  }
  await ctx.close()
}

await browser.close()
close()
if (failures) {
  console.error(`${failures} check(s) failed.`)
  process.exit(1)
}
console.log('All UI checks passed.')
