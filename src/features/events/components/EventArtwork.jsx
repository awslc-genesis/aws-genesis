import { useId } from 'react'

import { cn } from '@/utils/cn'

const ink = 'var(--color-ink)'
const paper = 'var(--color-paper)'
const ember = 'var(--color-ember)'
const light = 'var(--color-genesis-light)'

// The same silhouette makes the face and the fine contours on its cut edge.
// Scope the references per instance since tickets and detail pages can overlap.
function Relief({ shape, face, side, reverse = false }) {
  const id = useId()
  return (
    <g strokeLinejoin="round">
      <defs><path id={id} d={shape} /></defs>
      {[6, 5, 4, 3, 2, 1].map(i => (
        <use
          key={i}
          href={`#${id}`}
          x={i * (reverse ? -3 : 3)}
          y={i * 3}
          fill={side}
          stroke={i === 6 ? ember : ink}
          strokeWidth={i === 6 ? 2 : 1}
        />
      ))}
      <use href={`#${id}`} fill={face} stroke={light} strokeWidth="2.5" />
    </g>
  )
}

function Conversation({ face, side }) {
  return (
    <>
      <g transform="translate(70 26) skewY(10)">
        <Relief
          reverse
          shape="M-66-72H57a71 71 0 0 1 45 126l9 46-62-30H-66a71 71 0 0 1 0-142Z"
          face={side}
          side={face}
        />
        <path d="M-8-19H76M-8 6H50" stroke={light} strokeWidth="9" strokeLinecap="round" />
      </g>
      <g transform="translate(-50 -47) skewY(-10)">
        <Relief
          shape="M-67-76H57a76 76 0 0 1 0 152H-52l-62 33 8-44a76 76 0 0 1 39-141Z"
          face={face}
          side={side}
        />
        <path d="M-130-17Q-118-65-66-65H15" fill="none" stroke={paper} strokeWidth="3" />
        {[-55, -6, 43].map(x => (
          <g key={x}>
            <circle cx={x} cy="4" r="15" fill={light} />
            <circle cx={x} r="15" fill={ink} />
          </g>
        ))}
      </g>
    </>
  )
}

function Cloud({ face, side }) {
  return (
    <g transform="skewY(-9)">
      <g fill="none" stroke={ember} strokeWidth="3">
        <path d="M-94 38v46l-48 27v17M0 49v74M94 45v43l48 27v17" />
        {[-142, 0, 142].map(x => <circle key={x} cx={x} cy={x ? 137 : 132} r="9" fill={ink} />)}
      </g>
      <Relief
        shape="M-119 56a61 61 0 0 1-5-122 61 61 0 0 1 70-42 92 92 0 0 1 167 28 68 68 0 0 1-3 136Z"
        face={face}
        side={side}
      />
      <path d="M-111-62Q-99-105-49-95C-28-146 38-155 72-113" stroke={paper} strokeWidth="4" fill="none" />
      <path d="M-137 44h244q50 0 57-47" fill="none" stroke={light} strokeWidth="3" />
      <path d="M-6 16v-78m-32 32 32-32 32 32" fill="none" stroke={ink} strokeWidth="14" strokeLinejoin="round" />
    </g>
  )
}

function Design({ face, side }) {
  return (
    <>
      <g stroke={ember} strokeWidth="3" fill={ink}>
        <path d="M-186 19C-170 120-145 135-81 102S168-116 195-10" fill="none" strokeWidth="5" />
        <path d="M-203-88l33 208M-145 135-17 69M168-116l49 192" fill="none" />
        {[[ -203, -88 ], [ -170, 120 ], [ -145, 135 ], [ -17, 69 ], [ 168, -116 ], [ 217, 76 ]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="6" fill={ember} />
        ))}
        <path d="M-196 9h20v20h-20ZM185-20h20V0h-20ZM-91 92h20v20h-20Z" stroke={paper} />
      </g>
      <g transform="rotate(38)">
        <Relief shape="M-48-64l-36 73 84 119L84 9 48-64Z" face={face} side={side} />
        <path d="M0-64H48L84 9 0 128Z" fill={ink} opacity=".18" />
        <path d="M-42-50-72 8l49 73" stroke={paper} strokeWidth="3" fill="none" />
        <path d="M0 5v119" stroke={ink} strokeWidth="7" />
        <circle cy="5" r="21" fill={ink} stroke={light} strokeWidth="3" />
        <Relief shape="M-46-88v-59H46v59Z" face={side} side={face} />
        <Relief shape="M-65-104H65v38H-65Z" face={face} side={side} />
        <path d="M-57-95H43" stroke={paper} strokeWidth="3" />
      </g>
    </>
  )
}

function Certificate({ face, side }) {
  return (
    <g transform="rotate(-9) translate(-10 -18)">
      <Relief shape="M-160-104H160V98H-160Z" face={face} side={side} />
      <g fill="none" stroke={ink}>
        <path d="M-143-70q17 0 17-17H126q0 17 17 17V64q-17 0-17 17H-126q0-17-17-17Z" strokeWidth="3" />
        <path d="M-73-52H73" strokeWidth="14" />
        <path d="M-104-17H104M-89 4H78" strokeWidth="6" />
        <path d="M-114 59Q-43-2-76 45T-55 47Q-57 62-34 51L-13 49" strokeWidth="4" />
      </g>
      <g transform="translate(83 70)">
        <path d="M-32 12-58 91-28 78-14 100 0 41 14 100 29 78 56 91 32 12Z" stroke={ink} strokeWidth="4" fill={face} />
        <circle r="57" fill={side} stroke={ink} strokeWidth="5" />
        <circle r="49" fill="none" stroke={light} strokeWidth="9" strokeDasharray="2 4" />
        <circle r="38" fill={face} stroke={light} strokeWidth="2" />
        <path d="M-20 0-6 14 22-15" stroke={ink} strokeWidth="9" fill="none" />
      </g>
    </g>
  )
}

const drawings = { waves: Conversation, layers: Cloud, petals: Design, steps: Certificate }

export default function EventArtwork({ kind, className }) {
  const id = useId()
  const Drawing = drawings[kind]
  return (
    <svg
      viewBox="-300 -200 600 400"
      aria-hidden="true"
      className={cn('event-artwork pointer-events-none size-full', className)}
    >
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-120" y1="-165" x2="90" y2="166">
          <stop stopColor={paper} />
          <stop offset=".48" stopColor={ember} />
          <stop offset="1" stopColor="var(--color-genesis)" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x2=".65" y2="1">
          <stop stopColor={paper} />
          <stop offset=".24" stopColor={light} />
          <stop offset=".63" stopColor={ember} />
          <stop offset="1" stopColor="var(--color-genesis-dark)" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x2="1" y2=".4">
          <stop stopColor="var(--color-ember-deep)" />
          <stop offset=".5" stopColor={ink} />
          <stop offset="1" stopColor="var(--color-ember-deep)" />
        </linearGradient>
      </defs>
      {Drawing ? (
        <Drawing face={`url(#${id}-face)`} side={`url(#${id}-side)`} />
      ) : (
        <g stroke={`url(#${id})`} strokeWidth="2" fill="none">
          {Array.from({ length: 36 }, (_, index) => {
            const t = index / 35
            return (
              <ellipse
                key={index} rx="177" ry="86"
                transform={`translate(0 -44) scale(.96) rotate(${t * 156 - 95}) translate(${t * 108 - 54} 0)`}
              />
            )
          })}
        </g>
      )}
    </svg>
  )
}
