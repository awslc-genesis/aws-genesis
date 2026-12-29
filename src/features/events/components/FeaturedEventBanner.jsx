import { ArrowUpRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import { cn } from '@/utils/cn'
import { formatDates, photoOf, registrationState } from '../eventUtils'
import EventArtwork from './EventArtwork'
import EventBadge from './EventBadge'

export default function FeaturedEventBanner({ event }) {
  const photo = photoOf(event)
  const poster = event.poster && photo
  const cta = registrationState(event) === 'open' && !event.registration.url ? 'Register now' : 'View event'
  const facts = [formatDates(event), event.time, event.place].filter(Boolean)

  return (
    <TransitionLink
      to={`/events/${event.slug}`}
      className="group grid overflow-hidden bg-ink text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink lg:grid-cols-2"
    >
      <div className={cn('relative overflow-hidden lg:order-last', poster ? 'self-center' : 'aspect-[3/2] lg:aspect-auto lg:min-h-80')}>
        {photo ? (
          <img
            src={photo}
            width={event.photoWidth}
            height={event.photoHeight}
            alt=""
            className={poster
              ? 'h-auto w-full'
              : 'absolute inset-0 size-full object-cover grayscale transition-[filter,scale] duration-700 group-hover:scale-[1.03] group-hover:grayscale-0 group-focus-visible:grayscale-0'}
          />
        ) : (
          <EventArtwork kind={event.artwork} className="absolute inset-0" />
        )}
      </div>
      <div className="flex flex-col items-start justify-center px-6 pt-6 pb-8 sm:p-10 lg:p-12">
        <div className="flex items-center gap-3">
          <EventBadge event={event} className="bg-paper/10 text-paper" />
          <span className="type-label text-paper/70">{event.type}</span>
        </div>
        <h3 className="type-statement mt-6 text-balance">{event.title}</h3>
        <p className="type-body mt-4 max-w-[48ch] text-paper/75">{event.summary}</p>
        <p className="type-small mt-5 flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-ember" />
          {facts.join(' · ')}
        </p>
        <span className="btn mt-8 bg-paper text-ink group-hover:bg-ember">
          {cta}
          <ArrowUpRight aria-hidden="true" className="transition-[rotate] duration-300 group-hover:rotate-45" />
        </span>
      </div>
    </TransitionLink>
  )
}
