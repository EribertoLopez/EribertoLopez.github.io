import Link from 'next/link'
import { NAV_ITEMS, ViewId } from './nav-items'
import { QrIcon, SparkIcon } from './icons'
import ThemeToggle from './ThemeToggle'
import styles from './Shell.module.css'

type Props = {
  current: ViewId | null
  onAsk: () => void
  onShare: () => void
}

/** Desktop icon dock (1024px and wider): icon over label, current view in a filled tile with a seafoam edge mark. */
export default function Dock({ current, onAsk, onShare }: Props) {
  return (
    <nav className={styles.dock} aria-label="Sections">
      <span className={styles.dockMark} aria-hidden="true" />
      <ul className={styles.dockList}>
        {NAV_ITEMS.map(({ id, label, href, Icon }) => (
          <li key={id}>
            <Link href={href} className={styles.dockItem} aria-current={current === id ? 'page' : undefined}>
              <span className={styles.dockIcon}>
                <Icon />
              </span>
              <span>{label}</span>
            </Link>
          </li>
        ))}
        <li className={styles.dockAsk}>
          <button type="button" className={`${styles.dockItem} ${styles.ask}`} onClick={onAsk} aria-haspopup="dialog">
            <span className={styles.dockIcon}>
              <SparkIcon />
            </span>
            <span>Ask</span>
          </button>
        </li>
        <li>
          <button type="button" className={styles.dockItem} onClick={onShare} aria-haspopup="dialog" data-open-share>
            <span className={styles.dockIcon}>
              <QrIcon />
            </span>
            <span>Share</span>
          </button>
        </li>
        <li className={styles.dockTheme}>
          <ThemeToggle />
        </li>
      </ul>
    </nav>
  )
}
