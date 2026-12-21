import { useRef } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import PageLayout from '@/components/layout/PageLayout'
import Portrait from '@/features/team/components/Portrait'
import { findDepartment } from '@/features/team/data/departments'
import useReveal from '@/hooks/useReveal'
import NotFound from '@/pages/NotFound'

function Recruitment({ department }) {
  if (!department.application) return null
  return (
    <section data-reveal className="mt-24 border-t border-ink/15 pt-10 sm:mt-32">
      <h3 className="type-h2">Join <span className="text-genesis-gradient type-accent">{department.name}</span></h3>
      {department.recruiting ? (
        <TransitionLink className="btn btn-dark mt-6" to={`/join?department=${department.slug}`}>
          Apply to the team <ArrowRight aria-hidden="true" />
        </TransitionLink>
      ) : (
        <p className="type-lede mt-6 max-w-[52ch] text-ink/70">
          Department applications are closed. You can still{' '}
          <TransitionLink className="font-medium text-ink hover:text-ink/70" to="/join">join Genesis as a member</TransitionLink>.
        </p>
      )}
    </section>
  )
}

function DepartmentProfile({ department }) {
  const root = useRef(null)
  useReveal(root)
  const { lead, members, name, description } = department
  return (
    <PageLayout title={name}>
      <div ref={root} className="page-gutters pt-8 pb-24 sm:pt-12 sm:pb-36">
        <TransitionLink className="btn btn-quiet -ml-3" to="/team">
          <ArrowLeft aria-hidden="true" /> All teams
        </TransitionLink>
        <header className="mt-6 grid items-center gap-8 sm:mt-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12 lg:gap-24">
          <Portrait person={lead} priority className="w-full max-w-[30rem]" />
          <div data-reveal>
            <h2 className="type-display text-balance">{name}</h2>
            <p className="type-h3 mt-6">{lead.name}</p>
            <p className="type-small mt-1 text-ink/65">{[lead.role, lead.program].filter(Boolean).join(' \u00b7 ')}</p>
            <div className="mt-8 border-t border-ink/15 pt-6 sm:mt-12">
              <h3 className="type-label text-ink/60">What we do</h3>
              <p className="type-lede mt-3 max-w-[48ch]">{description}</p>
            </div>
          </div>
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
        <Recruitment department={department} />
      </div>
    </PageLayout>
  )
}

export default function Department() {
  const { department } = useParams()
  const profile = findDepartment(department)
  return profile ? <DepartmentProfile key={profile.slug} department={profile} /> : <NotFound />
}
