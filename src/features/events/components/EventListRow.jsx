import { ArrowUpRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import { cn } from '@/utils/cn'

import { statusOf } from '../eventUtils'
import EventBadge from './EventBadge'
import { stubDate } from './TicketStub'

// One event as a row in a list on the Events page: the big date, the title and
// summary, the type and place, the status badge and an arrow. Rows sit in a
// <ul> with a rule between them; on small screens the meta drops under the
// title.
export default function EventListRow({ event }) {
  const date = stubDate(event)
  const past = statusOf(event) === 'past'

  return (
    <TransitionLink
      to={`/events/${event.slug}`}
      className="group grid grid-cols-[4.5rem_1fr_auto] items-start gap-x-5 gap-y-3 py-7 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:grid-cols-[6rem_1fr_auto] sm:gap-x-8 lg:grid-cols-[7rem_minmax(0,1fr)_16rem_auto] lg:items-center lg:py-8"
    >
      {/* Gradient text only paints inside its own box, so it gets a taller
          line and a little side padding to fit the whole glyphs. */}
      <span className="flex flex-col">
        <span
          className={cn(
            'w-fit px-[0.06em] text-[32px] leading-[1.15] font-bold tracking-[-0.04em] sm:text-[40px]',
            past ? 'text-ink/35' : 'text-genesis-gradient',
          )}
        >
          {date.day}
        </span>
        <span className="type-label text-ink/55">{date.month}</span>
      </span>

      <span className="min-w-0">
        <span className="type-h3 block transition-colors group-hover:text-[#f68a2c]">{event.title}</span>
        <span className="type-body mt-1.5 block max-w-[52ch] text-ink/60">{event.summary}</span>
        <span className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 lg:hidden">
          <EventBadge event={event} />
          <span className="type-small text-ink/60">
            {event.type} · {event.place}
          </span>
        </span>
      </span>

      <span className="hidden flex-col items-start gap-2 lg:flex">
        <EventBadge event={event} />
        <span className="type-small text-ink/60">
          {event.type} · {event.place}
        </span>
      </span>

      <ArrowUpRight
        aria-hidden="true"
        className="mt-2 size-5 shrink-0 text-ink/40 transition-[color,rotate] duration-300 group-hover:rotate-45 group-hover:text-[#f68a2c] lg:mt-0"
      />
    </TransitionLink>
  )
}
