import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Dock from './Dock'
import BottomBar from './BottomBar'
import { viewForPath } from './nav-items'
import { openChat } from './actions'
import { useFocusViewHeading } from './useFocusViewHeading'
import ShareSheet from '../share/ShareSheet'
import styles from './Shell.module.css'

/** True when the address asks for Share mode: ?share=1 or #share. */
function shareRequested(): boolean {
  const { search, hash } = window.location
  return new URLSearchParams(search).get('share') === '1' || hash === '#share'
}

/** The visible Share button (dock on desktop, bottom bar on phones), used when there is no opener to return to. */
function visibleShareButton(): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>('[data-open-share]'))
  return all.find((el) => el.offsetWidth > 0 || el.offsetHeight > 0) ?? null
}

/** The app shell: skip link, desktop dock, phone bottom bar, Share mode, and the main region every page renders into. */
export default function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter()
  const current = viewForPath(router.pathname)
  const [share, setShare] = useState<{ open: boolean; instant: boolean }>({ open: false, instant: false })
  const opener = useRef<HTMLElement | null>(null)
  const isOpen = useRef(false)
  useFocusViewHeading()

  const openShare = useCallback((instant = false) => {
    if (isOpen.current) return
    isOpen.current = true
    const active = document.activeElement
    opener.current = active instanceof HTMLElement && active !== document.body ? active : null
    setShare({ open: true, instant })
  }, [])

  const closeShare = useCallback(() => {
    if (!isOpen.current) return
    isOpen.current = false
    setShare({ open: false, instant: false })
    // drop ?share=1 / #share so a refresh or Back does not reopen it
    if (shareRequested()) {
      const url = new URL(window.location.href)
      url.searchParams.delete('share')
      if (url.hash === '#share') url.hash = ''
      const as = url.pathname + url.search + url.hash
      // replaceState rather than router.replace: no route change event, so focus is not moved to the view heading.
      // Keep Next's history state and update only the visible URL it restores on Back/Forward.
      const state = window.history.state
      window.history.replaceState(state && typeof state === 'object' ? { ...state, as } : state, '', as)
    }
    const target = opener.current && document.contains(opener.current) ? opener.current : visibleShareButton()
    opener.current = null
    // after React removes `inert` from the page behind the sheet
    window.requestAnimationFrame(() => target?.focus({ preventScroll: true }))
  }, [])

  // deep links: ?share=1 or #share open Share on load and on in-app navigation
  useEffect(() => {
    if (router.isReady && shareRequested()) openShare(true)
  }, [router.isReady, router.asPath, openShare])

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#share') openShare()
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [openShare])

  const onShare = useCallback(() => openShare(), [openShare])

  return (
    <>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <Dock current={current} onAsk={openChat} onShare={onShare} />
      <BottomBar current={current} onAsk={openChat} onShare={onShare} />
      <main id="main" tabIndex={-1} className={styles.stage}>
        {children}
      </main>
      <ShareSheet open={share.open} instant={share.instant} onClose={closeShare} />
    </>
  )
}
