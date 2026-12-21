import { ArrowUpRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import Portrait from './Portrait'

export default function DepartmentCard({ department, index }) {
  const { slug, name, lead, recruiting } = department
  return (
    <li data-reveal>
      <TransitionLink
        to={`/team/${slug}`}
        className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <Portrait person={lead} priority={index < 3} />
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="type-h3 font-semibold">{name}</h3>
            <p className="type-small mt-1 text-ink/65">{lead.name}</p>
          </div>
          <ArrowUpRight
            aria-hidden="true"
            strokeWidth={1.5}
            className="mt-0.5 size-6 shrink-0 transition-[rotate,color] duration-300 group-hover:rotate-45 group-hover:text-ember group-focus-visible:rotate-45"
          />
        </div>
        {recruiting && (
          <span className="type-fine mt-3 inline-flex items-center gap-2 bg-ink px-3 py-1 text-paper">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-ember" /> Applications open
          </span>
        )}
      </TransitionLink>
    </li>
  )
}
