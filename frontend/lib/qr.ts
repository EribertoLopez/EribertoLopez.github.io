import qrcode from 'qrcode-generator'

export type QrMatrix = {
  /** modules per side, without the quiet zone */
  size: number
  /** SVG path of the dark modules, one unit per module, origin at the top-left module */
  path: string
}

/**
 * Encodes ASCII text as a QR code (error correction M, smallest version that fits)
 * and returns the dark modules as one SVG path, merging runs along each row.
 * Pure and deterministic, so it renders the same on the server and in the browser.
 */
export function qrMatrix(text: string, ecc: 'L' | 'M' | 'Q' | 'H' = 'M'): QrMatrix {
  const qr = qrcode(0, ecc)
  qr.addData(text, 'Byte')
  qr.make()
  const size = qr.getModuleCount()
  let path = ''
  for (let y = 0; y < size; y++) {
    let x = 0
    while (x < size) {
      if (!qr.isDark(y, x)) {
        x++
        continue
      }
      const start = x
      while (x < size && qr.isDark(y, x)) x++
      path += `M${start} ${y}h${x - start}v1h-${x - start}z`
    }
  }
  return { size, path }
}
