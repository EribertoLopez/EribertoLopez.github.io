// Square-cap line icons from the Noir seafoam v2 design (24px grid, currentColor).
// Shapes marked `data-fill` take a soft fill when their nav item is current.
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

export const HomeIcon = (p: IconProps) => (
  <svg {...base} strokeLinecap="square" strokeLinejoin="miter" {...p}>
    <path data-fill d="M6 9.5V20.5h12V9.5L12 4.2Z" stroke="none" />
    <path d="M3.5 11 12 3.5 20.5 11M6 9.5V20.5h12V9.5M10 20.5v-6h4v6" />
  </svg>
)

export const WriteIcon = (p: IconProps) => (
  <svg {...base} strokeLinejoin="miter" {...p}>
    <path data-fill d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19Z" />
    <path d="M14 6.5l3.5 3.5" />
  </svg>
)

export const GridIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path data-fill d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />
  </svg>
)

export const DocIcon = (p: IconProps) => (
  <svg {...base} strokeLinejoin="miter" {...p}>
    <path data-fill d="M14 3.5H6.5v17h11V8L14 3.5Z" />
    <path d="M14 3.5V8h3.5M9 12.5h6M9 16h6" />
  </svg>
)

export const SparkIcon = (p: IconProps) => (
  <svg {...base} stroke="none" fill="currentColor" {...p}>
    <path d="M12 2 14.6 9.4 22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z" />
  </svg>
)

export const QrIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7z" />
    <path
      d="M6 6h2v2H6zM16 6h2v2h-2zM6 16h2v2H6zM14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM18 14h2.5M14 18v2.5"
      fill="currentColor"
      strokeWidth={1.6}
    />
  </svg>
)

export const SunIcon = (p: IconProps) => (
  <svg {...base} strokeLinecap="square" {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </svg>
)

export const MoonIcon = (p: IconProps) => (
  <svg {...base} strokeLinejoin="miter" {...p}>
    <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
  </svg>
)

export const CopyIcon = (p: IconProps) => (
  <svg {...base} strokeLinejoin="miter" {...p}>
    <path d="M8.5 8.5h11v11h-11z" />
    <path d="M15.5 8.5V4.5h-11v11h4" />
  </svg>
)

export const CheckIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={2.8} strokeLinecap="square" {...p}>
    <path d="m5 12.8 4.4 4.4L19 7.6" />
  </svg>
)

export const PersonPlusIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={2.1} strokeLinecap="square" {...p}>
    <circle cx="9.5" cy="8" r="3.6" />
    <path d="M3 19.5c.6-3.4 3.3-5.4 6.5-5.4s5.9 2 6.5 5.4M18.5 8v6M15.5 11h6" />
  </svg>
)

export const SendIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={2.1} strokeLinecap="square" {...p}>
    <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8" />
    <path d="M5 12.5v8h14v-8" />
  </svg>
)

export const CloseIcon = (p: IconProps) => (
  <svg {...base} strokeLinecap="square" {...p}>
    <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />
  </svg>
)
