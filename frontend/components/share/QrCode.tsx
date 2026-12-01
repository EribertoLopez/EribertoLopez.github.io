import { useMemo } from 'react'
import { qrMatrix } from '../../lib/qr'

/** Quiet zone in modules (the QR spec minimum). */
const QUIET = 4

type Props = {
  text: string
  label: string
  className?: string
  hidden?: boolean
}

/** A QR code as crisp SVG: #0B1118 modules on white with a 4-module quiet zone, in both themes. */
export default function QrCode({ text, label, className, hidden }: Props) {
  const { size, path } = useMemo(() => qrMatrix(text), [text])
  const full = size + QUIET * 2
  return (
    <svg
      className={className}
      viewBox={`${-QUIET} ${-QUIET} ${full} ${full}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      style={hidden ? { display: 'none' } : undefined}
      data-qr-modules={size}
    >
      <rect x={-QUIET} y={-QUIET} width={full} height={full} fill="var(--qr-bg)" />
      <path d={path} fill="var(--qr-fg)" />
    </svg>
  )
}
