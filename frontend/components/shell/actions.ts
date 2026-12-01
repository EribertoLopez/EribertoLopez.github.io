// Shell actions shared by the dock and the bottom bar.
// Ask my AI lives in components/ask and Share mode in components/share.

export const OPEN_CHAT_EVENT = 'portfolio:open-chat'

/** Opens Ask my AI (components/ask/AskPanel). Anything on the page can call it, such as a landing button. */
export function openChat() {
  window.dispatchEvent(new Event(OPEN_CHAT_EVENT))
}
