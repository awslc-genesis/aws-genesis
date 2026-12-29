import { absoluteUrl, ORGANIZATION } from '@/config/seo'

const manilaDate = (date, time) => time ? `${date}T${time}:00+08:00` : date

// Keep tentative and online-only sessions out of physical event listings.
export function eventJsonLd(event, imageUrl) {
  const { address, date, endDate, startTime, endTime, mode, place, slug, title } = event
  if (!title || !slug || !date || !place || !['In person', 'Hybrid'].includes(mode)) return null
  if (!address?.streetAddress || !address.addressLocality || !address.addressCountry) return null

  const start = manilaDate(date, startTime)
  const end = (endDate || endTime) && manilaDate(endDate || date, endTime)
  if (!Number.isFinite(Date.parse(start))) return null
  if (end && (!Number.isFinite(Date.parse(end)) || Date.parse(end) < Date.parse(start))) return null

  return {
    '@type': 'Event',
    name: title,
    description: event.summary,
    url: absoluteUrl(`/events/${slug}`),
    ...(imageUrl && { image: imageUrl }),
    organizer: { '@type': 'Organization', name: ORGANIZATION.name, url: ORGANIZATION.url },
    startDate: start,
    ...(end && { endDate: end }),
    eventAttendanceMode: mode === 'Hybrid'
      ? 'https://schema.org/MixedEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.shortPlace || place,
      address: { '@type': 'PostalAddress', ...address },
    },
  }
}
