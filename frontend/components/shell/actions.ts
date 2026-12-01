// Shell actions shared by the dock and the bottom bar.
// Share mode (P-ROB-48) will replace shareSite with its own sheet.

export const OPEN_CHAT_EVENT = 'portfolio:open-chat'

/** Opens Ask my AI (components/ask/AskPanel). Anything on the page can call it, such as a landing button. */
export function openChat() {
  window.dispatchEvent(new Event(OPEN_CHAT_EVENT))
}

/**
 * Interim share: the system share sheet where it exists, otherwise copy the link.
 * Returns a short status message for an aria-live region, or null.
 */
export async function shareSite(): Promise<string | null> {
  const url = window.location.origin + window.location.pathname
  const nav = window.navigator as Navigator & { share?: (d: ShareData) => Promise<void> }
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ title: document.title, url })
      return null
    } catch {
      return null
    }
  }
  try {
    await nav.clipboard.writeText(url)
    return 'Link copied'
  } catch {
    return url
  }
}
