// Shell actions shared by the dock and the bottom bar.
// Ask my AI (P-ROB-47) will replace openChat with its own sheet. Share mode lives in components/share.

export const OPEN_CHAT_EVENT = 'portfolio:open-chat'

/** Opens the existing chat widget. */
export function openChat() {
  window.dispatchEvent(new Event(OPEN_CHAT_EVENT))
}
