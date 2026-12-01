import Link from 'next/link'
import View, { SITE_NAME } from '../components/shell/View'
import ThemeToggle from '../components/shell/ThemeToggle'

// Interim home inside the new shell. The one-screen landing is P-ROB-44.
const LINKS = [
  { href: '/writing', label: 'Writing' },
  { href: '/projects', label: 'Projects' },
  { href: '/resume', label: 'Résumé' },
]

export default function Index() {
  return (
    <View title={SITE_NAME}>
      <div className="flex items-start justify-between gap-4">
        <h1 tabIndex={-1} data-view-heading className="display text-[clamp(56px,17vw,140px)] focus:outline-none focus-visible:outline">
          {SITE_NAME}
        </h1>
        <div className="lg:hidden">
          <ThemeToggle />
        </div>
      </div>
      <div className="mt-4 border-t-4 border-sea pt-4">
        <p className="text-[clamp(18px,4vw,26px)] font-black uppercase leading-none [font-stretch:75%]">
          Software engineer<span className="text-sea-text"> · AI &amp; cloud</span>
        </p>
        <p className="mt-2 text-xl">I turn messy processes into systems that just work.</p>
      </div>
      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="chamfer-sm flex min-h-[56px] items-center justify-between bg-raise px-4 text-lg font-bold no-underline shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-line"
            >
              {l.label} <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </View>
  )
}
