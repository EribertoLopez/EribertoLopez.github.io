/** Helpers for the Writing and Projects card rails. */

/** First sentence of an excerpt, used as the card caption when no cardCaption is set. */
export function firstSentence(text?: string): string | undefined {
  if (!text) return undefined
  const clean = text.replace(/\s+/g, ' ').trim()
  const m = clean.match(/^(.+?[.!?])(\s|$)/)
  return m ? m[1] : clean
}
