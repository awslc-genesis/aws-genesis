import { useId } from 'react'

import { cn } from '@/utils/cn'

// Local covers for activities that do not have official posters yet.
// Each drawing is centered on (0, 0) inside a 600 × 400 frame.
function Contour({ kind, index }) {
  const t = index / 35
  switch (kind) {
    case 'waves':
      return (
        <path
          d={`M-284 ${-56 + 100 * t} C-128 ${-396 + 438 * t} 112 ${408 - 438 * t} 284 ${-55 + 140 * t}`}
        />
      )
    case 'layers':
      return (
        <rect
          x="-126" y="-126" width="252" height="252" rx="22"
          transform={`translate(0 ${160 * t - 80}) scale(1.2 .54) rotate(${30 + t * 30})`}
        />
      )
    case 'petals':
      return <ellipse cx="78" rx="102" ry="48" transform={`rotate(${index * 10})`} />
    case 'steps':
      return (
        <path
          d="M-130 120v-90h90v-90h90v-90h90"
          transform={`translate(${164 * t - 82} ${72 * t - 20})`}
        />
      )
    default:
      return (
        <ellipse
          rx="177" ry="86"
          transform={`translate(0 -44) scale(.96) rotate(${t * 156 - 95}) translate(${t * 108 - 54} 0)`}
        />
      )
  }
}

export default function EventArtwork({ kind, className }) {
  const gradient = useId()
  return (
    <svg
      viewBox="-300 -200 600 400"
      aria-hidden="true"
      className={cn('event-artwork size-full', className)}
    >
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="-120" y1="-165" x2="90" y2="166">
          <stop stopColor="var(--color-paper)" />
          <stop offset=".48" stopColor="var(--color-ember)" />
          <stop offset="1" stopColor="var(--color-genesis)" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${gradient})`} strokeWidth="2" fill="none">
        {Array.from({ length: 36 }, (_, index) => <Contour key={index} index={index} kind={kind} />)}
      </g>
    </svg>
  )
}
