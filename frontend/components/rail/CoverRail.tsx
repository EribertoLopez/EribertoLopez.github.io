import Link from 'next/link'
import { KeyboardEvent, MouseEvent, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import styles from './CoverRail.module.css'

export type RailCard = {
  key: string
  /** Display title on the card (short form). */
  title: string
  tag: string
  caption?: string
  /** Where the card goes. A bench card has no link. */
  href?: string
  /** Cover image. Without one the card is a text-only tile. */
  image?: string
  /** Button label: "Read" for posts, "Open" for projects. */
  cta?: string
  variant?: 'cover' | 'text' | 'bench'
}

export const RAIL_HINT = 'Hover, focus or tap a card to open it. Left and right arrow keys move between cards.'

/** Keeps hyphenated words ("10-agent", "multi-agent") from breaking at the hyphen. */
function Title({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          {i > 0 ? ' ' : null}
          {w.includes('-') ? <span className={styles.nb}>{w}</span> : w}
        </span>
      ))}
    </>
  )
}

const DESKTOP = '(min-width: 1024px)'
const isDesktop = () => typeof window !== 'undefined' && window.matchMedia(DESKTOP).matches

/**
 * The Writing and Projects rail.
 * Desktop (1024px and up): one card is open at a time and its cover fills it. Hover, keyboard focus
 * or a click opens a card; left and right arrow keys (and Home and End) move between cards. The first
 * card is open by default. A click on a closed card only opens it, so touch screens without hover
 * get the same two steps: tap to open, tap again to follow the link.
 * Phones: every card is open and they stack (CSS only).
 */
export default function CoverRail({ cards, label }: { cards: RailCard[]; label: string }) {
  const [open, setOpen] = useState(0)
  const items = useRef<(HTMLElement | null)[]>([])
  const hoverTimer = useRef<number>()
  // Which card was open when the pointer went down. Focus (and so opening) happens on pointer down,
  // before the click, so the click must look at the state from before it.
  const openAtPointerDown = useRef<number | null>(null)

  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  const onEnter = useCallback((i: number) => {
    if (!isDesktop()) return
    window.clearTimeout(hoverTimer.current)
    // A short delay so sweeping the pointer across the rail does not flicker every card open.
    hoverTimer.current = window.setTimeout(() => setOpen(i), 70)
  }, [])
  const onLeave = useCallback(() => window.clearTimeout(hoverTimer.current), [])

  const onClick = (i: number) => (e: MouseEvent) => {
    const wasOpen = openAtPointerDown.current === null ? open : openAtPointerDown.current
    openAtPointerDown.current = null
    if (isDesktop() && wasOpen !== i) {
      e.preventDefault()
      setOpen(i)
    }
  }

  const onKeyDown = (i: number) => (e: KeyboardEvent) => {
    let next = -1
    if (e.key === 'ArrowRight') next = Math.min(cards.length - 1, i + 1)
    else if (e.key === 'ArrowLeft') next = Math.max(0, i - 1)
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = cards.length - 1
    if (next < 0) return
    e.preventDefault()
    items.current[next]?.focus()
  }

  return (
    <ul className={styles.rail} aria-label={label}>
      {cards.map((c, i) => {
        const variant = c.variant ?? (c.image ? 'cover' : 'text')
        const num = String(i + 1).padStart(2, '0')
        const cls = [styles.card, styles[variant], open === i ? styles.open : ''].join(' ')
        const body = (
          <>
            {c.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className={styles.img} src={c.image} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
            ) : null}
            <span className={styles.shade} aria-hidden="true" />
            <span className={styles.spine} aria-hidden="true">
              <b>{num}</b>
              <span>{c.title}</span>
            </span>
            <span className={styles.body}>
              <span className={styles.meta}>
                <b aria-hidden="true">{num}</b>
                <span className={styles.tag}>{c.tag}</span>
              </span>
              <span className={styles.title}>
                <Title text={c.title} />
              </span>
              {c.caption ? <span className={styles.caption}>{c.caption}</span> : null}
              {variant === 'bench' ? (
                <span className={`${styles.go} ${styles.soon}`}>Coming soon</span>
              ) : (
                <span className={styles.go}>
                  {c.cta ?? 'Read'} <ArrowRight aria-hidden="true" size={18} strokeWidth={2.25} />
                </span>
              )}
            </span>
          </>
        )
        const common = {
          ref: (el: HTMLElement | null) => {
            items.current[i] = el
          },
          className: styles.hit,
          onFocus: () => setOpen(i),
          onPointerDown: () => {
            openAtPointerDown.current = open
          },
          onKeyDown: onKeyDown(i),
        }
        return (
          <li key={c.key} className={cls} onMouseEnter={() => onEnter(i)} onMouseLeave={onLeave}>
            {c.href ? (
              <Link href={c.href} {...common} onClick={onClick(i)}>
                {body}
              </Link>
            ) : (
              <div {...common} tabIndex={0} role="group" aria-label={`${c.title}, coming soon`} onClick={() => setOpen(i)}>
                {body}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
