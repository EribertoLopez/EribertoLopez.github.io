// Decodes both Share QR codes from real screenshots of the built site (ROB-153).
// For each viewport (390x844, 1440x900) and theme (dark, light), opens /?share=1, picks
// "My site" or "Add my contact", screenshots the page and decodes it with jsQR.
// Each decoded text must equal SITE_URL or buildVCard() exactly.
//
// Usage: npm run build && npm run verify:share
//   SHOTS_DIR=dir  also keep the screenshots
// Needs a Chromium that playwright-core can launch (`npx playwright-core install chromium` if missing).
import { createServer } from 'node:http'
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises'
import { join, extname, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { SITE_URL, buildVCard } from '../lib/contact.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'out')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.vcf': 'text/vcard', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' }

// a static server that mimics the CloudFront rewrite (extensionless path -> .html)
async function resolve(path) {
  for (const p of [path, path + '.html', join(path, 'index.html')]) {
    try {
      if ((await stat(p)).isFile()) return p
    } catch {}
  }
  return null
}
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const file = await resolve(join(root, decodeURIComponent(url.pathname)))
  if (!file) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' })
  res.end(await readFile(file))
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`

const expected = { site: SITE_URL, contact: buildVCard() }
const labels = { site: 'My site', contact: 'Add my contact' }
const shotsDir = process.env.SHOTS_DIR
if (shotsDir) await mkdir(shotsDir, { recursive: true })

/** Decodes the QR inside `box` (CSS px at deviceScaleFactor 1) of a full-page screenshot. */
function decode(png, box) {
  const x0 = Math.max(0, Math.floor(box.x))
  const y0 = Math.max(0, Math.floor(box.y))
  const w = Math.min(png.width - x0, Math.ceil(box.width))
  const h = Math.min(png.height - y0, Math.ceil(box.height))
  const data = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) {
    const from = ((y0 + y) * png.width + x0) * 4
    data.set(png.data.subarray(from, from + w * 4), y * w * 4)
  }
  return jsQR(data, w, h)?.data ?? null
}

const browser = await chromium.launch()
let failures = 0
for (const [w, h] of [[390, 844], [1440, 900]]) {
  for (const scheme of ['dark', 'light']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.goto(`${base}/?share=1`)
    await page.locator('#share[data-open="true"]').waitFor()
    for (const mode of ['site', 'contact']) {
      await page.getByRole('button', { name: labels[mode], exact: true }).click()
      await page.locator(`#share[data-mode="${mode}"]`).waitFor()
      await page.waitForTimeout(150)
      // screenshot the page, then decode the white QR panel region of that screenshot
      // (jsQR can lock onto other square shapes on the page, such as the dock's QR icon)
      const full = await page.screenshot()
      if (shotsDir) await writeFile(join(shotsDir, `qr-${w}-${scheme}-${mode}.png`), full)
      const box = await page.locator('#share [data-qr-panel]').boundingBox()
      const text = decode(PNG.sync.read(full), box)
      const ok = text === expected[mode]
      if (!ok) failures++
      console.log(`${ok ? 'PASS' : 'FAIL'}  ${w}x${h} ${scheme.padEnd(5)} ${mode.padEnd(7)} -> ${JSON.stringify(text)}`)
    }
    await ctx.close()
  }
}
await browser.close()
server.close()
if (failures) {
  console.error(`${failures} QR code(s) did not decode to the expected text.`)
  process.exit(1)
}
console.log('All 8 QR screenshots decoded to the expected text.')
