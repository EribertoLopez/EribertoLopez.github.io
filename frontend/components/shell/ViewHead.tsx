import { ReactNode } from 'react'
import ThemeToggle from './ThemeToggle'
import styles from './ViewHead.module.css'

type Props = {
  /** Two-digit view number shown in gold, e.g. "02". */
  number: string
  title: string
  description?: ReactNode
  /** Short mono hint on the right, wide desktop only (e.g. how to use the card rail). */
  hint?: ReactNode
}

/**
 * The heading every view starts with. The h1 takes focus after client-side navigation
 * (see AppShell). On phones the theme toggle sits here, since the bottom bar has no room for it.
 */
export default function ViewHead({ number, title, description, hint }: Props) {
  return (
    <header className={styles.head}>
      <span className={styles.num} aria-hidden="true">
        {number}
      </span>
      <div className={styles.titles}>
        <h1 className={styles.title} tabIndex={-1} data-view-heading>
          {title}
        </h1>
        {description ? <p className={styles.desc}>{description}</p> : null}
      </div>
      {hint ? <p className={styles.hint}>{hint}</p> : null}
      <div className={styles.toggle}>
        <ThemeToggle />
      </div>
    </header>
  )
}
