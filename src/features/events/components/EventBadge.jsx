import { cn } from '@/utils/cn'

import { registrationState, statusOf } from '../eventUtils'

// Small pill on a card: "Registration open", "Happening now", "Past"…
export default function EventBadge({ event, className }) {
  const status = statusOf(event)
  const reg = registrationState(event)
  const label =
    status === 'past' ? 'Past' : status === 'ongoing' ? 'Happening now' : reg === 'open' ? 'Registration open' : reg === 'closed' ? 'Registration closed' : 'Upcoming'
  const live = status !== 'past' && (reg === 'open' || status === 'ongoing')
  return (
    <span
      className={cn(
        'type-fine inline-flex items-center gap-1.5 rounded-none px-2.5 py-1 font-medium',
        live ? 'bg-ink text-paper' : 'bg-ink/[0.06] text-ink/60',
        className,
      )}
    >
      {live && <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f68a2c]" />}
      {label}
    </span>
  )
}
