// Chat state and the client for the existing chat API.
// Production calls NEXT_PUBLIC_CHAT_API_URL (API Gateway + Lambda); local dev without it calls /api/chat.
// The request asks for a stream. When the server answers with text/event-stream (the dev route does),
// the reply renders as it arrives; when it answers with JSON (the Lambda today), the whole reply lands at once.
import { useCallback, useEffect, useRef, useState } from 'react'

export type ChatRole = 'user' | 'assistant'
export type ChatMessage = { role: ChatRole; content: string }

const STORAGE_KEY = 'chat-widget-messages' // same key as the old widget, so a visitor keeps their conversation
const MAX_HISTORY = 20
export const MAX_MESSAGE_LENGTH = 2000

const CHAT_API_BASE = process.env.NEXT_PUBLIC_CHAT_API_URL || ''
const CHAT_API_URL = CHAT_API_BASE ? `${CHAT_API_BASE}/chat` : '/api/chat'

function load(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      : []
  } catch {
    return []
  }
}

function save(messages: ChatMessage[]) {
  try {
    if (messages.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    else window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* storage can be blocked; the chat still works for this visit */
  }
}

/** Reads `data: {"text": "..."}` lines from a server-sent event stream, ending at `data: [DONE]`. */
async function readEventStream(body: ReadableStream<Uint8Array>, onText: (t: string) => void) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let nl: number
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).trim()
      buffer = buffer.slice(nl + 1)
      if (!line.startsWith('data:')) continue
      const data = line.slice(5).trim()
      if (data === '[DONE]') return
      try {
        const parsed = JSON.parse(data)
        if (typeof parsed.text === 'string') onText(parsed.text)
      } catch {
        /* ignore a malformed line */
      }
    }
  }
}

function errorText(status: number, code?: string) {
  if (status === 429) return 'Too many questions in a short time. Please wait a minute and try again.'
  if (code === 'MESSAGE_TOO_LONG') return `That question is too long (${MAX_MESSAGE_LENGTH} characters at most).`
  return 'Sorry, I couldn’t answer that just now. Please try again.'
}

/** An error whose message is safe to show the visitor. */
class ChatFailure extends Error {}

export function useChat() {
  // Start empty on the server and the first client render; stored history loads after mount.
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busy = useRef(false)
  const loaded = useRef(false)

  useEffect(() => {
    setMessages(load())
    loaded.current = true
  }, [])

  useEffect(() => {
    if (loaded.current) save(messages)
  }, [messages])

  const send = useCallback(
    async (text: string) => {
      const question = text.trim()
      if (!question || busy.current) return
      if (question.length > MAX_MESSAGE_LENGTH) {
        setError(errorText(400, 'MESSAGE_TOO_LONG'))
        return
      }
      busy.current = true
      setError(null)
      setPending(true)
      const history = messages.slice(-MAX_HISTORY)
      setMessages((prev) => [...prev, { role: 'user', content: question }])

      // `started` is set here, not inside the state updater, because React may run updaters later.
      let started = false
      const appendText = (chunk: string) => {
        const first = !started
        started = true
        setMessages((prev) => {
          if (first) return [...prev, { role: 'assistant', content: chunk }]
          const next = prev.slice()
          const last = next[next.length - 1]
          next[next.length - 1] = { ...last, content: last.content + chunk }
          return next
        })
      }

      try {
        const res = await fetch(CHAT_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: question, history, stream: true }),
        })
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new ChatFailure(errorText(res.status, data?.error))
        }
        const type = res.headers.get('content-type') || ''
        if (type.includes('text/event-stream') && res.body) {
          await readEventStream(res.body, appendText)
        } else {
          const data = await res.json()
          if (typeof data?.response !== 'string') throw new ChatFailure(errorText(500))
          appendText(data.response)
        }
        if (!started) throw new ChatFailure(errorText(500))
      } catch (err) {
        setError(err instanceof ChatFailure ? err.message : errorText(500))
      } finally {
        busy.current = false
        setPending(false)
      }
    },
    [messages],
  )

  const clear = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  return { messages, pending, error, send, clear }
}
