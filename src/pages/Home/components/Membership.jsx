import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'

import CircularText from '@/components/animations/CircularText'
import SplitWords from '@/components/common/SplitWords'
import TransitionLink from '@/components/common/TransitionLink'
import { VISION_STATEMENT } from '@/config/club'
import { isCoarsePointer } from '@/utils/motion'

export default function Membership() {
  const pressStart = useRef(null)

  // Dragging spins the ring. A click or keyboard activation follows the link.
  function handleClick(event) {
    const start = pressStart.current
    pressStart.current = null
    if (event.detail && start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) {
      event.preventDefault()
    }
  }

  return (
    <div className="mx-auto mt-[calc(8svh+1.25rem)] max-w-4xl pb-[22svh] sm:mt-[calc(12svh+1.75rem)]">
      <TransitionLink
        data-member-cta
        to="/join"
        aria-label="Become a member"
        onPointerDown={event => {
          pressStart.current = { x: event.clientX, y: event.clientY }
        }}
        onClick={handleClick}
        className="relative z-10 mx-auto block w-fit rounded-full text-ink focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ink"
      >
        <CircularText
          text="* BECOME * A * MEMBER "
          onHover="speedUp"
          direction="clockwise"
          spinDuration={20}
          size={150}
          fontSize={18}
          fontWeight={700}
          // Touch users can scroll the page over the ring.
          draggable={!isCoarsePointer()}
          hoverTilt={20}
        >
          <ArrowUpRight className="size-9" strokeWidth={1.5} aria-hidden="true" />
        </CircularText>
      </TransitionLink>

      <p data-statement className="type-statement mt-[calc(8svh+1.25rem)] sm:mt-[calc(12svh+1.75rem)]">
        <SplitWords text={VISION_STATEMENT} />
      </p>
    </div>
  )
}
