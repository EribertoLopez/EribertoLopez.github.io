// Eri's public contact details and the vCard built from them.
// One source for the Save contact buttons (landing, résumé, Share) and the Share QR code.
// scripts/write-vcard.mjs writes public/eriberto-lopez.vcf from this file before every build,
// so keep this module free of imports (Node runs it directly with type stripping).

export const SITE_URL = 'https://eribertolopez.com/'

export const CONTACT = {
  givenName: 'Eriberto',
  familyName: 'Lopez',
  title: 'Software engineer',
  email: 'eribertolopez3@gmail.com',
  site: SITE_URL,
  linkedin: 'https://www.linkedin.com/in/eribertolopez/',
  github: 'https://github.com/EribertoLopez',
} as const

export type Contact = typeof CONTACT

/** Public path of the vCard file (served from public/). Use with a `download` attribute. */
export const VCARD_PATH = '/eriberto-lopez.vcf'
/** Suggested filename for the download. */
export const VCARD_FILENAME = 'eriberto-lopez.vcf'

/** Escapes a vCard 3.0 text value (RFC 2426 section 4): backslash, comma, semicolon, newline. */
function esc(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\;').replace(/\r?\n/g, '\\n')
}

/**
 * vCard 3.0 for Eri, with CRLF line ends as the spec requires.
 * Every line is short ASCII, so no line folding is needed.
 */
export function buildVCard(c: Contact = CONTACT): string {
  const fullName = `${c.givenName} ${c.familyName}`
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(c.familyName)};${esc(c.givenName)};;;`,
    `FN:${esc(fullName)}`,
    `TITLE:${esc(c.title)}`,
    `EMAIL;TYPE=INTERNET:${c.email}`,
    `URL:${c.site}`,
    `URL:${c.linkedin}`,
    `URL:${c.github}`,
    'END:VCARD',
  ]
  return lines.join('\r\n') + '\r\n'
}
