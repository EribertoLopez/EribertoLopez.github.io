import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { MoonIcon, SunIcon } from './icons'
import styles from './Shell.module.css'

/** Switches between dark and light through next-themes. Shows the sun in dark, the moon in light. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const next = resolvedTheme === 'light' ? 'dark' : 'light'
  const label = mounted ? `Switch to ${next} theme` : 'Switch theme'

  return (
    <button type="button" className={`${styles.toggle} ${className}`} aria-label={label} title={label} onClick={() => setTheme(next)}>
      {/* Both icons render; CSS shows the right one from data-theme, so there is no flash before hydration. */}
      <span className={styles.toggleSun}>
        <SunIcon />
      </span>
      <span className={styles.toggleMoon}>
        <MoonIcon />
      </span>
    </button>
  )
}
