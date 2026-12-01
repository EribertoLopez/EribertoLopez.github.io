import type { ComponentType, SVGProps } from 'react'
import { DocIcon, GridIcon, HomeIcon, WriteIcon } from './icons'

export type ViewId = 'home' | 'writing' | 'projects' | 'resume'

export type NavItem = {
  id: ViewId
  label: string
  href: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '/', Icon: HomeIcon },
  { id: 'writing', label: 'Writing', href: '/writing', Icon: WriteIcon },
  { id: 'projects', label: 'Projects', href: '/projects', Icon: GridIcon },
  { id: 'resume', label: 'Résumé', href: '/resume', Icon: DocIcon },
]

/** Which view a route belongs to, so the nav can mark it current. */
export function viewForPath(pathname: string): ViewId | null {
  if (pathname === '/') return 'home'
  const first = pathname.split('/')[1]
  if (first === 'writing' || first === 'latest' || first === 'ai') return 'writing'
  if (first === 'projects') return 'projects'
  if (first === 'resume') return 'resume'
  return null
}
