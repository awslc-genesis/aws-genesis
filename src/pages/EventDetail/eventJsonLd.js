import { absoluteUrl, ORGANIZATION } from '@/config/seo'

const ATTENDANCE_MODES = {
  'In person': 'https://schema.org/OfflineEventAttendanceMode',
  Online: 'https://schema.org/OnlineEventAttendanceMode',
  Hybrid: 'https://schema.org/MixedEventAttendanceMode',
}

// schema.org Event from an events.js entry, using only the fields that are set.
export function eventJsonLd(event) {
  const url = absoluteUrl(`/events/${event.slug}`)
  const online = event.mode === 'Online' || event.place === 'Online'
  return {
    '@type': 'Event',
    name: event.title,
    description: event.summary,
    url,
    organizer: { '@type': 'Organization', name: ORGANIZATION.name, url: ORGANIZATION.url },
    ...(event.date && { startDate: event.date }),
    ...(event.endDate && { endDate: event.endDate }),
    ...(ATTENDANCE_MODES[event.mode] && { eventAttendanceMode: ATTENDANCE_MODES[event.mode] }),
    ...(event.place && {
      location: online ? { '@type': 'VirtualLocation', url } : { '@type': 'Place', name: event.place },
    }),
  }
}
