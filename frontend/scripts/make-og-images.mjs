// Renders the 1200x630 link-preview images for /, /writing, /projects and /resume into public/og/ (ROB-158).
// It opens the built site so the cards use the real Archivo and Geist Mono fonts and the dark tokens.
// The images are committed; re-run after changing the copy below or the covers.
//
// Usage: npm run build && npm run og:images && npm run build   (the second build copies them into out/)
import { readFileSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { serveOut } from './lib/serve-out.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = join(here, '..', 'public', 'og')
const resume = JSON.parse(readFileSync(join(here, '..', 'content', 'resume', 'resume.json'), 'utf8'))

const portrait = `<figure class="photo"><img src="/assets/portrait/eri.jpg" alt=""></figure>`
const covers = (list) => `<div class="covers">${list.map((c) => `<img src="/assets/cards/${c}.jpg" alt="">`).join('')}</div>`

const CARDS = {
  home: {
    left: portrait,
    body: `<p class="kicker">eribertolopez.com</p>
      <h1 class="name">Eriberto Lopez</h1>
      <p class="role">Software engineer <span>· AI &amp; cloud</span></p>
      <p class="line">I turn messy processes into systems that just work.</p>`,
  },
  writing: {
    body: `<p class="kicker"><b>02</b></p>
      <h1 class="view">Writing</h1>
      <p class="line">Notes on AI agents, build logs, how I work, and the occasional personal post.</p>
      <p class="by">Eriberto Lopez · eribertolopez.com</p>`,
    right: covers(['running-10-agent-ai-org', 'multi-agent-lifestyle-trackers', 'sdlc-grok-cursor-linear']),
  },
  projects: {
    body: `<p class="kicker"><b>03</b></p>
      <h1 class="view">Projects</h1>
      <p class="line">Things made away from the keyboard, and one thing still on the bench.</p>
      <p class="by">Eriberto Lopez · eribertolopez.com</p>`,
    right: covers(['acrylic-pour-painting', 'banff-trip']),
  },
  resume: {
    left: portrait,
    body: `<p class="kicker"><b>04</b> Résumé</p>
      <h1 class="name">${resume.name}</h1>
      <p class="role">${resume.role}</p>
      <p class="line">${resume.intro}</p>`,
  },
}

const CSS = `
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; background: #0e0d0b; }
  .card { position: relative; display: flex; gap: 56px; width: 1200px; height: 630px; padding: 64px 72px; color: #f2ecdd;
    font-family: var(--font-text), sans-serif; background: #0e0d0b; }
  .card::before { content: ''; position: absolute; left: 0; top: 64px; bottom: 64px; width: 8px; background: #8ed6bc; }
  .photo { flex: 0 0 420px; height: 502px; overflow: hidden;
    clip-path: polygon(0 0, calc(100% - 28px) 0, 100% 28px, 100% 100%, 0 100%); }
  .photo img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%; display: block; }
  .body { flex: 1; display: flex; flex-direction: column; justify-content: center; min-width: 0; }
  .kicker { font-family: var(--font-mono), monospace; font-size: 22px; letter-spacing: .14em; text-transform: uppercase; color: #b9b09d; }
  .kicker b { color: #8ed6bc; font-weight: 600; margin-right: 12px; }
  .name, .view { font-family: var(--font-display), sans-serif; font-stretch: 62%; font-weight: 800; line-height: .95;
    letter-spacing: -.01em; text-transform: uppercase; margin-top: 22px; }
  .name { font-size: 84px; white-space: nowrap; }
  .view { font-size: 148px; color: #f2ecdd; }
  .role { margin-top: 26px; font-size: 32px; font-weight: 700; }
  .role span { color: #8ed6bc; }
  .line { margin-top: 18px; font-size: 30px; line-height: 1.35; color: #b9b09d; max-width: 640px; }
  .by { margin-top: auto; font-family: var(--font-mono), monospace; font-size: 20px; letter-spacing: .1em; text-transform: uppercase; color: #b9b09d; }
  .covers { flex: 0 0 360px; display: grid; gap: 14px; align-content: center; }
  .covers img { width: 100%; height: 150px; object-fit: cover; display: block;
    clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%); }
  .covers:has(img:nth-child(2):last-child) img { height: 230px; }
`

const { base, close } = await serveOut()
await mkdir(outDir, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: 'dark' })
await page.goto(base + '/', { waitUntil: 'networkidle' })
for (const [name, card] of Object.entries(CARDS)) {
  await page.evaluate(
    ({ css, html }) => {
      document.head.querySelectorAll('style[data-og]').forEach((s) => s.remove())
      const style = document.createElement('style')
      style.dataset.og = ''
      style.textContent = css
      document.head.appendChild(style)
      document.body.innerHTML = html
    },
    { css: CSS, html: `<main class="card">${card.left || ''}<div class="body">${card.body}</div>${card.right || ''}</main>` }
  )
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))))
  })
  await page.screenshot({ path: join(outDir, `${name}.png`), clip: { x: 0, y: 0, width: 1200, height: 630 } })
  console.log(`wrote public/og/${name}.png`)
}
await browser.close()
close()
