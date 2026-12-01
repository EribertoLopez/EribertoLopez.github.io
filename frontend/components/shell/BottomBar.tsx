import Link from 'next/link'
import { NAV_ITEMS, ViewId } from './nav-items'
import { QrIcon, SparkIcon } from './icons'
import styles from './Shell.module.css'

type Props = {
  current: ViewId | null
  onAsk: () => void
  onShare: () => void
}

/** Phone and tablet bottom bar (below 1024px). The current view gets a top bar, a filled icon chip and a bold label. */
export default function BottomBar({ current, onAsk, onShare }: Props) {
  return (
    <nav className={styles.bar} aria-label="Sections">
      <ul className={styles.barList}>
        {NAV_ITEMS.map(({ id, label, href, Icon }) => (
          <li key={id}>
            <Link href={href} className={styles.barItem} aria-current={current === id ? 'page' : undefined}>
              <span className={styles.barIcon}>
                <Icon />
              </span>
              <span>{label}</span>
            </Link>
          </li>
        ))}
        <li>
          <button type="button" className={`${styles.barItem} ${styles.ask}`} onClick={onAsk} aria-haspopup="dialog">
            <span className={styles.barIcon}>
              <SparkIcon />
            </span>
            <span>Ask</span>
          </button>
        </li>
        <li>
          <button type="button" className={styles.barItem} onClick={onShare} aria-haspopup="dialog" data-open-share>
            <span className={styles.barIcon}>
              <QrIcon />
            </span>
            <span>Share</span>
          </button>
        </li>
      </ul>
    </nav>
  )
}
