import { ReactNode, useCallback, useState } from 'react'
import { useRouter } from 'next/router'
import Dock from './Dock'
import BottomBar from './BottomBar'
import { viewForPath } from './nav-items'
import { openChat, shareSite } from './actions'
import { useFocusViewHeading } from './useFocusViewHeading'
import styles from './Shell.module.css'

/** The app shell: skip link, desktop dock, phone bottom bar, and the main region every page renders into. */
export default function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useRouter()
  const current = viewForPath(pathname)
  const [status, setStatus] = useState('')
  useFocusViewHeading()

  const onShare = useCallback(async () => {
    const msg = await shareSite()
    if (msg) {
      setStatus(msg)
      window.setTimeout(() => setStatus(''), 2500)
    }
  }, [])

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
      <p className={styles.status} role="status" aria-live="polite">
        {status}
      </p>
    </>
  )
}
