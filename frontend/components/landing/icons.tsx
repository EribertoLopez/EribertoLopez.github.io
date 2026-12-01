// Landing-only line icons from the Noir seafoam v2 prototype (24px grid, currentColor).
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  'aria-hidden': true,
  focusable: false,
} as const

export const PersonPlusIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={2.1} strokeLinecap="square" {...p}>
    <path d="M13.1 8a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0Z" />
    <path d="M3 19.5c.6-3.4 3.3-5.4 6.5-5.4s5.9 2 6.5 5.4M18.5 8v6M15.5 11h6" />
  </svg>
)

export const DownIcon = (p: IconProps) => (
  <svg {...base} strokeLinecap="square" {...p}>
    <path d="M12 3.5v12M6.5 10.5 12 16l5.5-5.5M5 20.5h14" />
  </svg>
)

export const MailIcon = (p: IconProps) => (
  <svg {...base} strokeLinejoin="miter" {...p}>
    <path d="M3.5 5.5h17v13h-17z" />
    <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
  </svg>
)

export const LinkedInIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M3.5 3.5h17v17h-17z" />
    <path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16" strokeLinecap="square" />
  </svg>
)

export const GitHubIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M9 19c-4 1.3-4-2-5.6-2.5M14.6 21v-3.4c0-1 .1-1.5-.5-2.1 2.6-.3 5.4-1.3 5.4-5.8a4.5 4.5 0 0 0-1.2-3.1 4.2 4.2 0 0 0-.1-3.1s-1-.3-3.3 1.2a11.3 11.3 0 0 0-6 0C6.6 3.2 5.6 3.5 5.6 3.5a4.2 4.2 0 0 0-.1 3.1 4.5 4.5 0 0 0-1.2 3.1c0 4.5 2.8 5.5 5.4 5.8-.6.6-.6 1.2-.5 2.1V21" />
  </svg>
)

export const ArrowIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={2.2} strokeLinecap="square" {...p}>
    <path d="M4.5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const UpRightIcon = (p: IconProps) => (
  <svg {...base} strokeLinecap="square" {...p}>
    <path d="M6.5 17.5l11-11M8 6.5h9.5V16" />
  </svg>
)
