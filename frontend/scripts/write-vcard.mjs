// Writes public/eriberto-lopez.vcf from lib/contact.ts (runs before `next build`).
// Usage: node --experimental-strip-types scripts/write-vcard.mjs [--check]
//   --check  exit 1 if the committed file is out of date instead of writing it.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildVCard, VCARD_PATH } from '../lib/contact.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'public', VCARD_PATH.replace(/^\//, ''))
const card = buildVCard()

if (process.argv.includes('--check')) {
  const current = existsSync(out) ? readFileSync(out, 'utf8') : ''
  if (current !== card) {
    console.error(`${VCARD_PATH} is out of date. Run: npm run vcard`)
    process.exit(1)
  }
  console.log(`${VCARD_PATH} is up to date.`)
} else {
  writeFileSync(out, card)
  console.log(`Wrote ${VCARD_PATH} (${card.length} bytes).`)
}
