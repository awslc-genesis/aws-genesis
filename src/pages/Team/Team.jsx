import { useRef } from 'react'

import PageLayout from '@/components/layout/PageLayout'
import DepartmentCard from '@/features/team/components/DepartmentCard'
import TeamHighlights from '@/features/team/components/TeamHighlights'
import { departments } from '@/features/team/data/departments'
import useReveal from '@/hooks/useReveal'
import Seo from '@/components/common/Seo'
import { pageTitle } from '@/config/seo'

export default function Team() {
  const root = useRef(null)
  useReveal(root)

  return (
    <PageLayout title="Core Team">
      <Seo
        title={pageTitle('Core Team')}
        path="/team"
        description="Meet the student officers leading AWS Learning Club – Genesis at TSU. Explore the executive team and the work of each department."
      />
      <div ref={root} className="page-gutters mx-auto max-w-6xl pt-12 pb-24 sm:pt-20 sm:pb-36">
        <header data-reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="type-display">
            Core <span className="text-genesis-gradient type-accent">Team</span>
          </h2>
          <p className="type-lede max-w-[40ch] text-ink/70 md:pb-1">
            Meet the students leading Genesis. Choose a team to see who’s involved and what they do.
          </p>
        </header>
        <ul className="lead-previews mt-12 grid justify-items-center gap-x-8 gap-y-12 sm:mt-16 sm:grid-cols-2 sm:gap-y-16 lg:grid-cols-3">
          {departments.map((department, index) => (
            <DepartmentCard key={department.slug} department={department} index={index} />
          ))}
        </ul>
        <TeamHighlights />
      </div>
    </PageLayout>
  )
}
