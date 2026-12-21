import { cn } from '@/utils/cn'

function initials(name) {
  const words = name.split(' ')
  return words[0][0] + words.at(-1)[0]
}

export default function Portrait({ person, className, priority = false }) {
  return (
    <div className={cn('team-portrait relative aspect-square overflow-hidden', className)} aria-hidden="true">
      {person.photo ? (
        <img
          src={person.photo}
          width={person.width}
          height={person.height}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="size-full object-cover object-top"
        />
      ) : (
        <div className="ember-glow grid size-full place-items-center bg-ink">
          <span className="type-display text-genesis-gradient">{initials(person.name)}</span>
        </div>
      )}
    </div>
  )
}
