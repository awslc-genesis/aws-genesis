import { ArrowUpRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import { cn } from '@/utils/cn'

import { formatDates, photoOf, registrationState, statusOf } from '../eventUtils'
import EventBadge from './EventBadge'

// The next event on the Events page, as a wide banner rather than a ticket.
// The banner takes the photo's own aspect ratio: the photo sits in the flow at
// full width and natural height. On wide screens the title, summary, facts and
// call to action are laid over its lower part, on a dark radial wash that
// rises from the bottom edge; on smaller screens, where a short photo
// couldn't hold them, they sit below it.
export default function FeaturedEventBanner({ event }) {
  const past = statusOf(event) === 'past'
  const reg = registrationState(event)
  const cta = reg === 'open' ? 'Register now' : 'View event'
  const facts = [formatDates(event), event.time, event.type, event.place].filter(Boolean)

  return (
    <TransitionLink
      to={`/events/${event.slug}`}
      className="group relative isolate block overflow-hidden bg-ink text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <img
        src={photoOf(event)}
        alt=""
        className={cn(
          'relative -z-10 block h-auto w-full transition-[filter,scale] duration-700 ease-out group-hover:scale-[1.03]',
          past ? 'grayscale' : 'grayscale group-hover:grayscale-0',
        )}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block"
        style={{
          background:
            'radial-gradient(150% 90% at 50% 100%, rgb(14 12 17 / 0.5), rgb(14 12 17 / 0.32) 30%, rgb(14 12 17 / 0.14) 55%, rgb(14 12 17 / 0.04) 78%, transparent)',
        }}
      />

      <EventBadge
        event={event}
        className={cn('absolute top-5 left-5 sm:top-7 sm:left-8 lg:left-12', reg !== 'open' && 'bg-paper/15 text-paper/80')}
      />

      <div className="flex flex-col gap-8 px-5 pt-7 pb-7 sm:px-8 lg:absolute lg:inset-x-0 lg:bottom-0 lg:pt-0 sm:pb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:px-12 lg:pb-12">
        <div className="min-w-0 max-w-3xl">
          <p className="type-label text-paper/60">Next up</p>
          <h3 className="type-h3 lg:type-statement mt-3">{event.title}</h3>
          <p className="type-body mt-4 max-w-[52ch] text-paper/70">{event.summary}</p>
          <p className="type-small mt-6 flex flex-wrap gap-x-3 gap-y-1 text-paper/80">
            {facts.map((fact, i) => (
              <span key={i} className="inline-flex items-center gap-3">
                {i > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-[#f68a2c]" />}
                {fact}
              </span>
            ))}
          </p>
        </div>

        <span className="type-small inline-flex h-12 shrink-0 items-center gap-2 self-start bg-paper px-6 font-medium text-ink transition-colors group-hover:bg-[#f68a2c] lg:self-end">
          {cta}
          <ArrowUpRight aria-hidden="true" className="size-4 transition-[rotate] duration-300 group-hover:rotate-45" />
        </span>
      </div>
    </TransitionLink>
  )
}
