import { ArrowUpRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import Portrait from './Portrait'

export default function DepartmentCard({ department, index }) {
  const { slug, name, lead, recruiting } = department
  return (
    <li data-reveal className="w-11/12 max-w-[17rem] sm:w-full sm:max-w-[18rem]">
      <TransitionLink
        to={`/team/${slug}`}
        className="lead-print group block h-full border border-ink/10 bg-white p-3 pb-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <Portrait person={lead} priority={index < 3} />
        <div className="mt-4 flex items-start justify-between gap-2 px-1">
          <h3 className="type-h3 font-semibold">{name}</h3>
          <ArrowUpRight
            aria-hidden="true"
            strokeWidth={1.5}
            className="mt-1 size-5 shrink-0 transition-[rotate,color] duration-300 group-hover:text-ember group-focus-visible:text-ember motion-safe:group-hover:rotate-45 motion-safe:group-focus-visible:rotate-45"
          />
        </div>
        <p className="type-small mt-1 px-1 text-ink/65">{lead.name}</p>
        {recruiting && (
          <span className="type-fine mt-3 inline-flex items-center gap-2 bg-ink px-3 py-1 text-paper">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-ember" /> Applications open
          </span>
        )}
      </TransitionLink>
    </li>
  )
}
