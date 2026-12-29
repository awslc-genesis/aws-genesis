import { useId } from 'react'

// Project a wireframe ring onto the same plane as the event ticket drawings.
// Its circular cross sections narrow to a line at the top and bottom.
const radius = 106
const tube = 30
const tilt = 0.64
const depth = Math.sqrt(1 - tilt * tilt)
const fixed = value => Number(value.toFixed(2))

function aroundRing(count, draw) {
  return Array.from({ length: count }, (_, i) => {
    const angle = 2 * Math.PI * (i + 0.5) / count
    return draw(Math.cos(angle), Math.sin(angle), i)
  })
}

const crossSections = aroundRing(60, (x, y, i) => {
  const angle = fixed(Math.atan2(y, tilt * x) * 180 / Math.PI)
  return (
    <ellipse
      key={i}
      rx={tube}
      ry={fixed(tube * depth * Math.abs(x))}
      transform={`translate(${fixed(radius * x)} ${fixed(radius * y * tilt)}) rotate(${angle})`}
    />
  )
})

const contours = aroundRing(12, (x, y, i) => {
  const r = radius + tube * x
  return <ellipse key={i} cy={fixed(tube * depth * y)} rx={fixed(r)} ry={fixed(r * tilt)} />
})

export default function PartnershipArtwork() {
  const id = useId()
  const front = `url(#${id}-front)`
  const back = `url(#${id}-back)`

  return (
    <svg viewBox="-218 -174 436 348" className="size-full" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-front`} gradientUnits="userSpaceOnUse" x1="-76" y1="-76" x2="82" y2="68">
          <stop stopColor="var(--color-paper)" />
          <stop offset=".36" stopColor="var(--color-genesis-light)" />
          <stop offset=".68" stopColor="var(--color-flame)" />
          <stop offset="1" stopColor="var(--color-genesis-dark)" />
        </linearGradient>
        <linearGradient id={`${id}-back`} gradientUnits="userSpaceOnUse" x1="-78" y1="-75" x2="82" y2="40">
          <stop stopColor="var(--color-flame)" />
          <stop offset=".44" stopColor="var(--color-ember)" />
          <stop offset=".68" stopColor="var(--color-genesis-light)" />
          <stop offset="1" stopColor="var(--color-paper)" />
        </linearGradient>
        <g id={`${id}-ring`} transform="translate(-60 0) rotate(16)">
          <ellipse rx={radius} ry={radius * tilt} stroke="var(--color-ink)" strokeWidth={tube * 2 + 8} />
          <g strokeWidth="1.35">{crossSections}</g>
          <g strokeWidth="1" opacity=".78">{contours}</g>
        </g>
        <clipPath id={`${id}-lower`}><rect x="-220" width="440" height="180" /></clipPath>
      </defs>
      {/* The nearer ring swaps at the second crossing. */}
      <g transform="rotate(-32)">
        <use href={`#${id}-ring`} stroke={front} />
        <use href={`#${id}-ring`} stroke={back} transform="scale(-1 1)" />
        <g clipPath={`url(#${id}-lower)`}>
          <use href={`#${id}-ring`} stroke={front} />
        </g>
      </g>
    </svg>
  )
}
