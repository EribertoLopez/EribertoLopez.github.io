import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import QrCode from './QrCode'
import { CheckIcon, CopyIcon, PersonPlusIcon, SendIcon } from '../shell/icons'
import { SITE_URL, VCARD_FILENAME, VCARD_PATH, buildVCard } from '../../lib/contact'
import styles from './ShareSheet.module.css'

type Mode = 'site' | 'contact'

type Props = {
  open: boolean
  /** open without the slide-in (deep links) */
  instant?: boolean
  onClose: () => void
}

const CAPTIONS: Record<Mode, string> = {
  site: 'Scan with your camera to open my site.',
  contact: 'Scan with your camera to add me to your contacts.',
}

const VCARD = buildVCard()
const SITE_LABEL = SITE_URL
const DRAG_CLOSE_PX = 90

type WakeLockSentinelLike = { release: () => Promise<void>; addEventListener: (t: 'release', cb: () => void) => void }
type NavigatorExtras = Navigator & {
  share?: (data: ShareData) => Promise<void>
  canShare?: (data: ShareData) => boolean
  wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> }
}

/**
 * Share mode: "My site" / "Add my contact" QR codes, Copy link, Save contact (.vcf), and Share… where supported.
 * A bottom sheet on phones and a centred dialog on desktop. Rendered into <body> so it can make the
 * rest of the page inert while it is open.
 */
export default function ShareSheet({ open, instant = false, onClose }: Props) {
  const [mounted, setMounted] = useState(false)
  const [mode, setMode] = useState<Mode>('site')
  const [canNativeShare, setCanNativeShare] = useState(false)
  const [copyMsg, setCopyMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const sheetRef = useRef<HTMLElement>(null)
  const urlRef = useRef<HTMLSpanElement>(null)
  const copyTimer = useRef<number>()
  const dragStart = useRef<number | null>(null)
  const dragMoved = useRef(0)

  useEffect(() => {
    const el = document.createElement('div')
    el.setAttribute('data-share-root', '')
    document.body.appendChild(el)
    rootRef.current = el
    setMounted(true)
    setCanNativeShare(typeof (navigator as NavigatorExtras).share === 'function')
    return () => {
      el.remove()
      rootRef.current = null
    }
  }, [])

  // keep the page behind out of reach while open, and stop it scrolling
  useEffect(() => {
    if (!mounted) return
    const sheet = sheetRef.current
    if (sheet) {
      if (open) sheet.removeAttribute('inert')
      else sheet.setAttribute('inert', '')
    }
    if (!open) return
    const root = rootRef.current
    const behind = Array.from(document.body.children).filter(
      (el) => el !== root && el.tagName !== 'SCRIPT' && !el.hasAttribute('inert'),
    )
    behind.forEach((el) => el.setAttribute('inert', ''))
    const html = document.documentElement
    const prevOverflow = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      behind.forEach((el) => el.removeAttribute('inert'))
      html.style.overflow = prevOverflow
    }
  }, [open, mounted])

  // focus the selected tab on open
  useEffect(() => {
    if (!open || !mounted) return
    const btn = sheetRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    btn?.focus({ preventScroll: true })
  }, [open, mounted])

  // screen wake lock while open; re-request when the tab becomes visible again; tolerate rejection
  useEffect(() => {
    if (!open) return
    let lock: WakeLockSentinelLike | null = null
    let cancelled = false
    const request = () => {
      const wl = (navigator as NavigatorExtras).wakeLock
      if (!wl || lock) return
      wl.request('screen').then(
        (l) => {
          if (cancelled) {
            l.release().catch(() => {})
            return
          }
          lock = l
          l.addEventListener('release', () => {
            if (lock === l) lock = null
          })
        },
        () => {},
      )
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') request()
    }
    request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
      lock?.release().catch(() => {})
      lock = null
    }
  }, [open])

  // Esc closes; Tab stays inside the sheet
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      const sheet = sheetRef.current
      if (!sheet) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const items = Array.from(sheet.querySelectorAll<HTMLElement>('button:not([hidden]), a[href]')).filter(
        (el) => el.offsetWidth > 0 || el.offsetHeight > 0,
      )
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!sheet.contains(active)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [open, onClose])

  // reset transient state when closed
  useEffect(() => {
    if (open) return
    setDragY(0)
    setDragging(false)
    setCopyMsg(null)
    window.clearTimeout(copyTimer.current)
  }, [open])

  const flash = useCallback((text: string, ok: boolean) => {
    setCopyMsg({ text, ok })
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopyMsg(null), 2200)
  }, [])

  const selectUrl = useCallback(() => {
    const el = urlRef.current
    if (!el) return
    try {
      const range = document.createRange()
      range.selectNodeContents(el)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
    } catch {
      /* selection is a convenience only */
    }
  }, [])

  // Copy link: Clipboard API, then execCommand, then leave the URL selected; always say what happened
  const onCopy = useCallback(() => {
    const fallback = () => {
      selectUrl()
      let ok = false
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      flash(ok ? 'Copied' : 'Link selected', ok)
    }
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(SITE_URL).then(() => flash('Copied', true), fallback)
      } else fallback()
    } catch {
      fallback()
    }
  }, [flash, selectUrl])

  const onNativeShare = useCallback(() => {
    const nav = navigator as NavigatorExtras
    if (!nav.share) return
    let data: ShareData = { title: 'Eriberto Lopez', text: 'Eriberto Lopez, software engineer', url: SITE_URL }
    if (mode === 'contact' && typeof File !== 'undefined' && nav.canShare) {
      const file = new File([VCARD], VCARD_FILENAME, { type: 'text/vcard' })
      if (nav.canShare({ files: [file] })) data = { title: 'Eriberto Lopez', files: [file] }
    }
    nav.share(data).catch(() => {})
  }, [mode])

  // drag the handle down to dismiss; a tap closes too
  const onGripDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    dragStart.current = e.clientY
    dragMoved.current = 0
    setDragging(true)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* not all pointers can be captured */
    }
  }
  const onGripMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragStart.current === null) return
    const dy = Math.max(0, e.clientY - dragStart.current)
    dragMoved.current = Math.max(dragMoved.current, Math.abs(e.clientY - dragStart.current))
    setDragY(dy)
  }
  const onGripUp = () => {
    if (dragStart.current === null) return
    dragStart.current = null
    setDragging(false)
    if (dragY > DRAG_CLOSE_PX) onClose()
    else setDragY(0)
  }
  const onGripClick = () => {
    if (dragMoved.current < 4) onClose()
    dragMoved.current = 0
  }

  if (!mounted || !rootRef.current) return null

  const copied = copyMsg?.ok
  return createPortal(
    <>
      <div className={styles.scrim} data-open={open} onClick={onClose} aria-hidden="true" />
      <section
        ref={sheetRef}
        className={styles.sheet}
        id="share"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        aria-hidden={!open}
        data-open={open}
        data-mode={mode}
        data-instant={instant}
        data-dragging={dragging}
        style={dragY ? { transform: `translateY(${dragY}px)` } : undefined}
      >
        <button
          type="button"
          className={styles.grip}
          aria-label="Close share screen (or drag down)"
          onPointerDown={onGripDown}
          onPointerMove={onGripMove}
          onPointerUp={onGripUp}
          onPointerCancel={onGripUp}
          onClick={onGripClick}
        >
          <span />
        </button>
        <div className={styles.body}>
          <h2 className={styles.title} id="share-title">
            Scan me
          </h2>
          <div className={styles.seg} role="group" aria-label="What the QR code shares">
            <button type="button" aria-pressed={mode === 'site'} onClick={() => setMode('site')}>
              My site
            </button>
            <button type="button" aria-pressed={mode === 'contact'} onClick={() => setMode('contact')}>
              Add my contact
            </button>
          </div>
          <div className={styles.qrPanel} data-qr-panel>
            <div className={styles.qrCard}>
              <QrCode className={styles.qr} text={SITE_URL} label="QR code for eribertolopez.com" hidden={mode !== 'site'} />
              <QrCode
                className={styles.qr}
                text={VCARD}
                label="QR code that adds Eriberto Lopez to your contacts"
                hidden={mode !== 'contact'}
              />
            </div>
          </div>
          <div className={styles.foot}>
            <p className={styles.url}>
              <span ref={urlRef} onClick={selectUrl}>
                {SITE_LABEL}
              </span>
            </p>
            <p className={styles.caption} aria-live="polite">
              {CAPTIONS[mode]}
            </p>
            <div className={styles.acts}>
              <button type="button" className={styles.btn} data-done={Boolean(copyMsg)} onClick={onCopy}>
                {copied ? <CheckIcon /> : <CopyIcon />}
                <span>{copyMsg ? copyMsg.text : 'Copy link'}</span>
              </button>
              <a className={`${styles.btn} ${styles.save}`} href={VCARD_PATH} download={VCARD_FILENAME}>
                <PersonPlusIcon />
                <span>Save contact (.vcf)</span>
              </a>
              <button
                type="button"
                className={`${styles.btn} ${styles.send}`}
                hidden={!canNativeShare}
                onClick={onNativeShare}
              >
                <SendIcon />
                <span>Share&hellip;</span>
              </button>
            </div>
            <p className={styles.hint}>Turn your screen brightness up for faster scanning</p>
            <button type="button" className={`${styles.btn} ${styles.done}`} onClick={onClose}>
              Done
            </button>
          </div>
        </div>
        <p className={styles.status} role="status">
          {copyMsg?.text ?? ''}
        </p>
      </section>
    </>,
    rootRef.current,
  )
}
