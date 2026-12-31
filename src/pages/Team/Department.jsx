import { useRef } from 'react'
import { useParams } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import PageLayout from '@/components/layout/PageLayout'
import Portrait from '@/features/team/components/Portrait'
import TeamHighlights from '@/features/team/components/TeamHighlights'
import { findDepartment } from '@/features/team/data/departments'
import useReveal from '@/hooks/useReveal'
import NotFound from '@/pages/NotFound'
import Seo from '@/components/common/Seo'
import { pageTitle } from '@/config/seo'

function Recruitment({ department }) {
  if (!department.application) return null
  const { recruiting, slug } = department
  return (
    <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
      <TransitionLink
        className="btn btn-dark"
        to={recruiting ? `/join?department=${slug}` : '/join'}
        aria-describedby={recruiting ? undefined : 'recruitment-status'}
      >
        {recruiting ? 'Apply to the team' : 'Join Genesis as a member'}
        <ArrowRight aria-hidden="true" />
      </TransitionLink>
      {!recruiting && (
        <p id="recruitment-status" className="type-small text-ink/65">Department applications are closed.</p>
      )}
    </div>
  )
}

function DepartmentProfile({ department }) {
  const root = useRef(null)
  useReveal(root)
  const { lead, members, name, description } = department
  return (
    <PageLayout title={name}>
      <Seo title={pageTitle(name)} path={`/team/${department.slug}`} description={description} />
      <div ref={root} className="page-gutters pt-4 pb-24 sm:pt-8 sm:pb-36">
        <TransitionLink className="btn btn-quiet -ml-3" to="/team">
          <ArrowLeft aria-hidden="true" /> All teams
        </TransitionLink>
        <header className="mt-6 grid items-center gap-10 sm:mt-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12 lg:gap-24">
          <div data-reveal className="md:col-start-2 md:row-start-1">
            <h2 className="type-display text-balance">{name}</h2>
            <div className="mt-6 border-t border-ink/15 pt-6 sm:mt-8">
              <h3 className="type-label text-ink/60">What we do</h3>
              <p className="type-lede mt-3 max-w-[48ch]">{description}</p>
            </div>
            <Recruitment department={department} />
          </div>
          <figure className="w-full max-w-[30rem] md:col-start-1 md:row-start-1">
            <Portrait person={lead} priority />
            <figcaption className="mt-5">
              <p className="type-h3">{lead.name}</p>
              <p className="type-small mt-1 text-ink/65">{[lead.role, lead.program].filter(Boolean).join(' \u00b7 ')}</p>
            </figcaption>
          </figure>
        </header>

        {members.length > 0 && (
          <section className="mt-24 sm:mt-32">
            <h3 data-reveal className="type-h2">
              Meet the <span className="text-genesis-gradient type-accent">team</span>
            </h3>
            <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {members.map(person => (
                <li data-reveal key={person.name}>
                  <Portrait person={person} className="w-2/3 max-w-[21rem] sm:w-full" />
                  <h4 className="type-h3 mt-5">{person.name}</h4>
                  <p className="type-body mt-2 text-ink/70">{person.role}</p>
                  {person.program && <p className="type-small mt-1 text-ink/60">{person.program}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
        <TeamHighlights memory={department.memory} />
      </div>
    </PageLayout>
  )
}

export default function Department() {
  const { department } = useParams()
  const profile = findDepartment(department)
  return profile ? <DepartmentProfile key={profile.slug} department={profile} /> : <NotFound />
}
