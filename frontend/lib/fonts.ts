import { Archivo } from 'next/font/google'
import localFont from 'next/font/local'

// Archivo variable font with the width axis, so the display voice can use font-stretch: 62%.
// Body and buttons use the same family at 400-800.
export const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
})

// Geist Mono for numerals, tags, dates and hints. Self-hosted from the geist package
// (this Next.js version's Google font list does not include Geist Mono).
export const geistMono = localFont({
  src: '../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2',
  weight: '100 900',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
})
