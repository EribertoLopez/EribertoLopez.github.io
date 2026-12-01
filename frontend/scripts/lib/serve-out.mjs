// Serves the static export in `out/` the way CloudFront does (extensionless path -> .html,
// folder -> index.html), so the checks run against the files that production ships.
// Usage: const { base, close } = await serveOut()
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { join, extname, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'out')

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.vcf': 'text/vcard',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
}

async function resolve(path) {
  for (const p of [path, path + '.html', join(path, 'index.html')]) {
    try {
      if ((await stat(p)).isFile()) return p
    } catch {}
  }
  return null
}

export async function serveOut() {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x')
    const file = await resolve(join(outDir, decodeURIComponent(url.pathname)))
    if (!file) {
      res.writeHead(404, { 'content-type': types['.html'] })
      return res.end(await readFile(join(outDir, '404.html')).catch(() => 'Not found'))
    }
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' })
    res.end(await readFile(file))
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }
}
