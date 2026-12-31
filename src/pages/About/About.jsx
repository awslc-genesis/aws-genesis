import { useRef } from 'react'

import AwsLogo from '@/components/common/AwsLogo'
import PageLayout from '@/components/layout/PageLayout'
import { CLUB_STATEMENT, PILLARS } from '@/config/club'
import { upcomingEvents } from '@/features/events/eventUtils'
import { departments } from '@/features/team/data/departments'
import useReveal from '@/hooks/useReveal'
import Seo from '@/components/common/Seo'
import { pageTitle } from '@/config/seo'
import Vulpes from './Vulpes'

// Count the public directory, not the club's general membership.
const officers = new Set(departments.flatMap(team => [team.lead, ...team.members]))

export default function About() {
  const root = useRef(null)
  useReveal(root)
  const stats = [
    { value: officers.size, label: 'Officers' },
    { value: departments.length, label: 'Teams' },
    { value: upcomingEvents().length, label: 'Upcoming events' },
  ]

  return (
    <PageLayout title="About Genesis">
      <Seo
        title={pageTitle('About the Club')}
        path="/about"
        description="Learn how AWS Learning Club – Genesis helps Tarlac State University students build cloud skills, work on projects and prepare for tech careers."
      />
      <div ref={root} className="page-gutters py-24 sm:py-36">
        {/* Mission, with the AWS logo beside it. */}
        <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,1fr)_min(42rem,45vw)] lg:gap-20">
          <div data-reveal className="w-[min(45vw,14rem)] text-aws-ink">
            <AwsLogo className="h-auto w-full" />
          </div>
          <p data-reveal className="type-statement">
            {CLUB_STATEMENT}
          </p>
        </div>

        {/* Mission and vision. */}
        <div className="mt-28 grid gap-12 sm:mt-40 md:grid-cols-2">
          <div data-reveal>
            <p className="type-label text-ink/55">Mission</p>
            <p className="type-h3 mt-6 max-w-[28ch]">
              Make cloud skills reachable for every student, whatever their course or year.
            </p>
          </div>
          <div data-reveal>
            <p className="type-label text-ink/55">Vision</p>
            <p className="type-h3 mt-6 max-w-[28ch]">
              A campus where students graduate having already built and shipped on the cloud.
            </p>
          </div>
        </div>

        <Vulpes />

        {/* What we do: the three pillars. */}
        <ul className="mt-28 sm:mt-40">
          {PILLARS.map((pillar, i) => (
            <li
              key={pillar.title}
              data-reveal
              className="grid gap-6 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_min(42rem,45vw)] lg:gap-20"
            >
              <p className="type-label text-ink/55">No.{String(i + 1).padStart(2, '0')}</p>
              <div>
                <h2 className="type-h2">{pillar.title}</h2>
                <p className="type-body mt-6 max-w-[40ch] text-ink/60">{pillar.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="pt-12">
          <p data-reveal className="type-label text-ink/55">
            In numbers
          </p>
          <dl className="mt-12 grid grid-cols-3 gap-4 sm:gap-8">
            {stats.map(stat => (
              <div key={stat.label} data-reveal className="flex flex-col gap-3">
                <dt className="type-label order-2 text-ink/55">{stat.label}</dt>
                <dd className="type-h1 tabular-nums">{String(stat.value).padStart(2, '0')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </PageLayout>
  )
}
