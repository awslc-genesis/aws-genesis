import { useRef } from 'react'
import { useParams } from 'react-router'
import { ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import PageLayout from '@/components/layout/PageLayout'
import {
  EventArtwork,
  EventBadge,
  RegistrationForm,
  findEvent,
  formatDates,
  photoOf,
  registrationState,
  statusOf,
} from '@/features/events'
import useReveal from '@/hooks/useReveal'
import { cn } from '@/utils/cn'
import NotFound from '@/pages/NotFound'
import Seo, { JsonLd } from '@/components/common/Seo'
import { absoluteUrl, pageTitle } from '@/config/seo'
import { eventJsonLd } from './eventJsonLd'

const DATE = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const longDate = value => DATE.format(new Date(`${value}T00:00:00Z`))

// One event's page (/events/<slug>): what it is, when and where, and its
// registration form when it takes sign-ups.
export default function EventDetail() {
  const { slug } = useParams()
  const event = findEvent(slug)
  return event ? <EventPage key={event.slug} event={event} /> : <NotFound />
}

function EventPage({ event }) {
  const root = useRef(null)
  useReveal(root)

  const status = statusOf(event)
  const reg = registrationState(event)
  const photo = photoOf(event)
  const poster = event.poster && photo
  const image = photo ? { url: absoluteUrl(photo), width: event.photoWidth, height: event.photoHeight } : undefined
  const schema = eventJsonLd(event, image?.url)
  const schedule = event.date && [formatDates(event), event.time, event.shortPlace || event.place].filter(Boolean).join(' · ')
  const facts = [
    { label: 'Date', value: event.date ? formatDates(event) : 'TBA' },
    event.time && { label: 'Time', value: event.time },
    { label: 'Venue', value: event.place || 'TBA' },
    event.mode && { label: 'Format', value: event.mode },
    ...(event.details ?? []),
  ].filter(Boolean)

  return (
    <PageLayout title={event.title}>
      <Seo
        title={pageTitle(event.shortTitle ? `${event.shortTitle} ${event.type}` : event.title)}
        description={schedule ? `${event.summary} ${schedule}` : event.summary}
        path={`/events/${event.slug}`}
        image={image}
      />
      {schema && <JsonLd data={schema} />}
      <div ref={root} className={cn('page-gutters pb-24 sm:pb-36', poster ? 'pt-10' : 'pt-12 sm:pt-16')}>
        <TransitionLink
          to="/events"
          className="type-small inline-flex items-center gap-2 rounded-sm text-ink/60 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" /> All events
        </TransitionLink>

        <header
          className={cn(
            'mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16',
            poster ? 'lg:items-center' : 'sm:mt-14 lg:items-end',
          )}
        >
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="type-label text-ink/55">{event.type}</p>
              <EventBadge event={event} />
            </div>
            <h2 className={cn('type-display mt-5 text-balance [overflow-wrap:anywhere]', poster && 'lg:type-h2')}>
              {event.title}
            </h2>
            <p className="type-lede mt-6 max-w-[48ch] text-ink/70">
              {[formatDates(event), event.time].filter(Boolean).join(' · ')}
              {event.place && <span className="block">{event.place}</span>}
            </p>
            {reg === 'open' && (
              <div className="mt-8 flex flex-col items-start gap-2">
                {event.registration.url ? (
                  <>
                    <a href={event.registration.url} target="_blank" rel="noreferrer" className="btn btn-dark">
                      {event.registration.label ?? 'Register'} <ArrowUpRight aria-hidden="true" />
                    </a>
                    {event.registration.note && <p className="type-small text-ink/65">{event.registration.note}</p>}
                  </>
                ) : (
                  <a href="#register" className="btn btn-dark">
                    Register <ArrowDown aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
          <div className={cn('overflow-hidden bg-ink/5', !poster && 'aspect-[3/2]')}>
            {photo ? (
              <img
                src={photo}
                width={event.photoWidth}
                height={event.photoHeight}
                alt={poster ? `${event.shortTitle || event.title} event poster` : ''}
                className={cn(poster ? 'h-auto w-full' : 'size-full object-cover', status === 'past' && 'grayscale')}
              />
            ) : (
              <EventArtwork kind={event.artwork} />
            )}
          </div>
        </header>

        <section
          aria-label="About this event"
          className="mt-20 grid gap-12 sm:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-20"
        >
          <dl data-reveal className="grid h-fit grid-cols-2 gap-x-8 lg:grid-cols-1">
            {facts.map(fact => (
              <div key={fact.label} className="py-4">
                <dt className="type-fine text-ink/60">{fact.label}</dt>
                <dd className="type-body mt-1">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div data-reveal>
            <p className="type-lede max-w-[52ch] font-medium">{event.summary}</p>
            {event.about?.map(paragraph => (
              <p key={paragraph} className="type-body mt-4 max-w-[60ch] text-ink/65">
                {paragraph}
              </p>
            ))}
            {status === 'past' && event.recap && (
              <a
                href={event.recap}
                target="_blank"
                rel="noreferrer"
                className="type-body group mt-10 inline-flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <span className="transition-colors group-hover:text-ink/70">See the recap</span>
                <ArrowUpRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
              </a>
            )}
          </div>
        </section>

        {event.speakers?.length > 0 && (
          <section id="speakers" aria-labelledby="speakers-title" className="mt-16 scroll-mt-20 border-t border-ink/15 pt-12 sm:mt-24 sm:pt-16">
            <h2 id="speakers-title" className="type-h2 pb-[0.1em]">
              Meet the <span className="text-genesis-gradient type-accent">{event.speakers.length === 1 ? 'speaker' : 'speakers'}</span>
            </h2>
            {event.speakers.map(speaker => {
              const artwork = photoOf(speaker)
              return (
                <article key={speaker.name} data-reveal className="mt-10 grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-20">
                  {artwork && (
                    <a
                      href={artwork}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open full image of ${speaker.name}`}
                      className="block focus-visible:outline-2 focus-visible:outline-offset-4"
                    >
                      <img src={artwork} width={speaker.photoWidth} height={speaker.photoHeight} alt="" loading="lazy" className="h-auto w-full" />
                    </a>
                  )}
                  <div className={cn(!artwork && 'sm:col-span-2')}>
                    <h3 className="type-h3">{speaker.name}</h3>
                    <p className="type-body mt-2 font-medium">{speaker.role}</p>
                    <p className="type-body mt-5 max-w-[52ch] text-ink/70">{speaker.bio}</p>
                  </div>
                </article>
              )
            })}
          </section>
        )}

        {/* Registration, only for events that take sign-ups on this site. */}
        {event.registration && !event.registration.url && (
          <section
            id="register"
            aria-labelledby="register-title"
            className="mt-24 grid scroll-mt-24 gap-8 sm:mt-36 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16"
          >
            {/* Heading on the side, form beside it, so the form stays small. */}
            <div className="lg:sticky lg:top-28 lg:h-fit">
              <h2 id="register-title" className="type-h3 font-semibold">
                Register for <span className="text-genesis-gradient type-accent">{event.title}</span>
              </h2>
              {reg === 'open' && (
                <p className="type-body mt-3 max-w-[40ch] text-ink/60">
                  {event.registration.note ?? 'Fill in your details and review them before you register.'}
                  {event.registration.closes && ` Closes ${longDate(event.registration.closes)}.`}
                </p>
              )}
            </div>
            <div className="min-w-0 max-w-2xl">
              {reg === 'open' ? (
                <RegistrationForm event={event} />
              ) : (
                <p className="type-lede max-w-[48ch] text-ink/60">
                  {status === 'past'
                    ? 'This event has ended. Thanks to everyone who joined.'
                    : 'Registration for this event is closed.'}{' '}
                  See what’s next on the{' '}
                  <TransitionLink to="/events" className="font-medium text-ink transition-colors hover:text-ink/70">
                    Events page
                  </TransitionLink>
                  .
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </PageLayout>
  )
}
