// Ask my AI: a pull-up sheet on phones and a side panel on desktop (1024px and up, where the dock shows). Opened by the shell's Ask buttons (or anything that calls openChat()).
// It is a modal dialog: the page behind is inert, Tab stays inside, Esc / the close button / the drag handle close it,
// and focus returns to whatever opened it.
import { FormEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import { OPEN_CHAT_EVENT } from '../shell/actions'
import { CloseIcon, SparkIcon } from '../shell/icons'
import { MAX_MESSAGE_LENGTH, useChat } from './useChat'
import styles from './AskPanel.module.css'

// Draft copy (to be approved with the other placeholders in ROB-160).
const GREETING = 'Hi, I’m Eri’s assistant. I’ve read his résumé and posts, so ask me about his work, what he’s built or how he got here.'
const SUGGESTIONS = ['What AI has he shipped?', 'How did biology lead to software?', 'What did he lead at Strateos?']

const DRAG_CLOSE_PX = 90
const DESKTOP = '(min-width: 1024px)' // same breakpoint as the dock in Shell.module.css
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

export default function AskPanel() {
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [announce, setAnnounce] = useState('')
  const { messages, pending, error, send, clear } = useChat()

  const dialogRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const drag = useRef<{ y: number; dy: number } | null>(null)

  useEffect(() => setMounted(true), [])

  const close = useCallback(() => setOpen(false), [])

  // Open from the shell.
  useEffect(() => {
    const onOpen = () => {
      returnTo.current = document.activeElement as HTMLElement | null
      setOpen(true)
    }
    window.addEventListener(OPEN_CHAT_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen)
  }, [])

  // While open: the page behind is inert and does not scroll; Esc closes. On close, focus goes back.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const page = document.getElementById('__next')
    if (!open) {
      dialog.setAttribute('inert', '')
      return
    }
    dialog.removeAttribute('inert')
    page?.setAttribute('inert', '')
    const root = document.documentElement
    const prevOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault()
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)

    // Desktop: focus the question box so a visitor can type straight away.
    // Phone: focus the heading instead, so the keyboard does not cover the sheet on open.
    const desktop = window.matchMedia(DESKTOP).matches
    const t = window.setTimeout(() => (desktop ? inputRef.current : headingRef.current)?.focus({ preventScroll: true }), 50)

    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      page?.removeAttribute('inert')
      root.style.overflow = prevOverflow
      const back = returnTo.current
      if (back && document.contains(back)) back.focus({ preventScroll: true })
    }
  }, [open, mounted])

  // Keep the newest message in view.
  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, pending, error, open])

  // Screen readers hear "Thinking" and then the whole answer once, not every streamed piece.
  const wasPending = useRef(false)
  useEffect(() => {
    if (pending && !wasPending.current) setAnnounce('Thinking…')
    if (!pending && wasPending.current) {
      const last = messages[messages.length - 1]
      setAnnounce(error ? error : last?.role === 'assistant' ? last.content.replace(/[*_`#>]/g, '') : '')
    }
    wasPending.current = pending
  }, [pending, messages, error])

  // Tab and Shift+Tab cycle inside the dialog.
  const onDialogKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetWidth > 0 || el.offsetHeight > 0,
    )
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === headingRef.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const ask = (text: string) => {
    if (pending) return
    send(text)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (pending || !draft.trim()) return
    send(draft)
    setDraft('')
  }

  // Drag the handle down to close (phone).
  const onGripDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    drag.current = { y: e.clientY, dy: 0 }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* not supported */
    }
    if (dialogRef.current) dialogRef.current.style.transition = 'none'
  }
  const onGripMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag.current || !dialogRef.current) return
    drag.current.dy = Math.max(0, e.clientY - drag.current.y)
    dialogRef.current.style.transform = `translateY(${drag.current.dy}px)`
  }
  const onGripUp = () => {
    const d = drag.current
    const el = dialogRef.current
    if (!d || !el) return
    el.style.transition = ''
    el.style.transform = ''
    if (d.dy > DRAG_CLOSE_PX) close()
    // A tap (or Enter / Space) on the handle is handled by onClick.
    window.setTimeout(() => {
      drag.current = null
    }, 0)
  }
  const onGripClick = () => {
    if (!drag.current || drag.current.dy < 4) close()
  }

  if (!mounted) return null

  const waiting = pending && messages[messages.length - 1]?.role !== 'assistant'

  return createPortal(
    <>
      <div className={styles.scrim} data-open={open || undefined} onClick={close} aria-hidden="true" />
      <section
        ref={dialogRef}
        className={styles.panel}
        data-open={open || undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ask-title"
        aria-hidden={open ? undefined : true}
        onKeyDown={onDialogKeyDown}
      >
        <button
          type="button"
          className={styles.grip}
          aria-label="Close (or drag down)"
          onPointerDown={onGripDown}
          onPointerMove={onGripMove}
          onPointerUp={onGripUp}
          onPointerCancel={onGripUp}
          onClick={onGripClick}
        >
          <span />
        </button>

        <header className={styles.head}>
          <h2 id="ask-title" ref={headingRef} tabIndex={-1} className={styles.title}>
            <SparkIcon width={18} height={18} />
            Ask my AI
          </h2>
          <div className={styles.headActions}>
            {messages.length > 0 && (
              <button
                type="button"
                className={styles.clear}
                onClick={() => {
                  clear()
                  inputRef.current?.focus()
                }}
              >
                New chat
              </button>
            )}
            <button type="button" className={styles.ctl} onClick={close} aria-label="Close">
              <CloseIcon />
            </button>
          </div>
        </header>

        <div ref={threadRef} className={styles.thread}>
          <p className={`${styles.msg} ${styles.ai}`}>{GREETING}</p>
          <p className={styles.chipsLabel} id="ask-suggestions">
            Try asking
          </p>
          <div className={styles.chips} role="group" aria-labelledby="ask-suggestions">
            {SUGGESTIONS.map((q) => (
              <button key={q} type="button" className={styles.chip} onClick={() => ask(q)} aria-disabled={pending || undefined}>
                {q}
              </button>
            ))}
          </div>

          {messages.map((m, i) =>
            m.role === 'user' ? (
              <p key={i} className={`${styles.msg} ${styles.me}`}>
                {m.content}
              </p>
            ) : (
              <div key={i} className={`${styles.msg} ${styles.ai} ${styles.md}`}>
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
            ),
          )}

          {waiting && (
            <p className={`${styles.msg} ${styles.ai} ${styles.thinking}`}>
              <span className={styles.dots} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              Thinking
            </p>
          )}
          {error && <p className={styles.error}>{error}</p>}
        </div>

        <div className={styles.composerWrap}>
          <form className={styles.composer} onSubmit={onSubmit}>
            <label className={styles.srOnly} htmlFor="ask-input">
              Your question
            </label>
            <input
              id="ask-input"
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about my experience"
              autoComplete="off"
              enterKeyHint="send"
              maxLength={MAX_MESSAGE_LENGTH}
            />
            <button type="submit" className={styles.send} aria-disabled={pending || !draft.trim() || undefined}>
              Ask
            </button>
          </form>
          <p className={styles.disclaimer}>Answers are AI-generated and can be wrong.</p>
        </div>

        <p className={styles.srOnly} role="status" aria-live="polite">
          {announce}
        </p>
      </section>
    </>,
    document.body,
  )
}
