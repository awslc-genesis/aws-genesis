import { ArrowUpRight } from 'lucide-react'

import TiltedCard, { TiltedCardLayer } from '@/components/animations/TiltedCard'
import TransitionLink from '@/components/common/TransitionLink'
import { cn } from '@/utils/cn'

import { formatDates, latestEvents, photoOf } from '../eventUtils'
import EventArtwork from './EventArtwork'
import EventBadge from './EventBadge'
import TicketStub from './TicketStub'
import useEventStrip from './useEventStrip'

// The home page shows up to six events: upcoming (and ongoing) ones soonest
// first, topped up with the most recent past ones when fewer are coming up.
// Edit events in ../data/events.js; this strip and the Events page both read it.
const EVENTS = latestEvents()

function TicketFace({ event, photo }) {
  if (event.poster && photo) {
    // The artwork already carries the title. Keep the badge in its clear lower-left area.
    return (
      <div className="relative size-full overflow-hidden bg-ink">
        <img
          src={photo}
          width={event.photoWidth}
          height={event.photoHeight}
          loading="lazy"
          decoding="async"
          draggable={false}
          alt=""
          className="event-ticket-poster size-full object-cover"
        />
        <h3 className="sr-only">{event.title}</h3>
        <EventBadge event={event} className="absolute bottom-[8%] left-[5%] bg-ink text-paper" />
      </div>
    )
  }

  return (
    <>
      {!photo && <EventArtwork kind={event.artwork} className="event-ticket-art" />}
      <TiltedCardLayer depth={20}>
        <EventBadge
          event={event}
          className={cn('absolute top-4 left-4', !photo && 'bg-paper/10 text-paper')}
        />
      </TiltedCardLayer>
      <TiltedCardLayer depth={30} className={photo ? 'mix-blend-difference' : ''}>
        <h3 className="type-h3 absolute right-6 bottom-5 left-6 text-white sm:bottom-6 sm:left-7">
          {event.shortTitle || event.title}
        </h3>
      </TiltedCardLayer>
    </>
  )
}

function EventCard({ event, mode }) {
  const photo = photoOf(event)
  const background = event.poster ? null : photo
  const isStatic = mode === 'static'
  const face = <TicketFace event={event} photo={photo} />

  return (
    <li
      className={cn(
        'relative shrink-0 self-center text-ink',
        mode === 'pinned' && 'w-[min(90vw,52svh)]',
        mode === 'free' && 'w-[min(85vw,28rem)] snap-center',
        isStatic && 'w-full',
      )}
    >
      {!isStatic && (
        <div className="aspect-[3/2]">
          <TiltedCard
            className="event-tilt"
            imageSrc={background}
            intrinsicWidth={event.photoWidth}
            intrinsicHeight={event.photoHeight}
            altText=""
            captionText={event.title}
            containerHeight="100%"
            containerWidth="100%"
            imageHeight="100%"
            imageWidth="100%"
            radius={0}
            rotateAmplitude={12}
            scaleOnHover={1.05}
            gyroscope={false}
            glare={0}
            shadow={0.2}
            backContent={
              <div className="flex size-full flex-col justify-between bg-ink p-4 text-paper sm:p-6 lg:p-8">
                <p className="type-label text-paper/55">
                  {[formatDates(event), event.place].filter(Boolean).join(' · ')}
                </p>
                <p className="type-body max-w-[36ch] text-paper/80">{event.summary}</p>
                <p className="type-label text-paper/55">Flip back</p>
              </div>
            }
          >
            {face}
          </TiltedCard>
        </div>
      )}

      {/* In reduced motion, link the entire ticket instead of flipping it. */}
      <TransitionLink
        to={`/events/${event.slug}`}
        aria-label={`View event: ${event.title}`}
        className={cn(
          'block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink',
          !isStatic && 'group',
        )}
      >
        {isStatic && (
          <div className="relative aspect-[3/2]">
            {background && (
              <img
                src={background}
                width={event.photoWidth}
                height={event.photoHeight}
                alt=""
                loading="lazy"
                className="size-full object-cover grayscale"
              />
            )}
            {face}
          </div>
        )}
        <TicketStub event={event} />
      </TransitionLink>
    </li>
  )
}

export default function EventsSection({ className }) {
  const { root, track, mode } = useEventStrip(EVENTS)

  return (
    <section
      ref={root}
      id="events"
      aria-labelledby="events-title"
      className={cn('relative', mode !== 'pinned' && 'scroll-mt-24', className)}
    >
      <div className={mode === 'pinned' ? 'sticky top-0 flex h-svh flex-col overflow-hidden pt-28 pb-10' : undefined}>
        <div className="page-gutters flex items-end justify-between gap-6">
          <h2 id="events-title" className="type-h2">
            Latest <span className="text-genesis-gradient type-accent">Events</span>
          </h2>
          <div className="flex flex-col items-end gap-4 pb-2">
            <p className="type-body hidden max-w-[32ch] text-right text-ink/60 sm:block">
              Meet the club, practice new skills and build your first AWS project.
            </p>
            <TransitionLink to="/events" className="btn btn-quiet -mr-3 pinned:h-10">
              All events <ArrowUpRight aria-hidden="true" />
            </TransitionLink>
          </div>
        </div>

        <ul
          ref={track}
          className={cn(
            'page-gutters mt-8 sm:mt-10',
            mode === 'pinned' && 'mx-auto flex min-h-0 w-max flex-1 gap-20 will-change-transform',
            mode === 'free' && 'flex snap-x snap-proximity gap-4 overflow-x-auto py-6 sm:gap-12',
            mode === 'static' && 'grid gap-8 sm:grid-cols-2 lg:grid-cols-3',
          )}
        >
          {EVENTS.map(event => (
            <EventCard key={event.slug} event={event} mode={mode} />
          ))}
        </ul>
      </div>
    </section>
  )
}
