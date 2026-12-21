import { useRef } from 'react'

import PageLayout from '@/components/layout/PageLayout'
import DepartmentCard from '@/features/team/components/DepartmentCard'
import { departments } from '@/features/team/data/departments'
import useReveal from '@/hooks/useReveal'

export default function Team() {
  const root = useRef(null)
  useReveal(root)

  return (
    <PageLayout title="Meet the team">
      <div ref={root} className="page-gutters pt-12 pb-24 sm:pt-20 sm:pb-36">
        <header data-reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="type-display">
            Meet the <span className="text-genesis-gradient type-accent">team.</span>
          </h2>
          <p className="type-lede max-w-[40ch] text-ink/70 lg:pb-1">
            Get to know the students behind Genesis. Explore each department and see how you can get involved.
          </p>
        </header>
        <ul className="mt-10 grid gap-x-6 gap-y-14 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-20">
          {departments.map((department, index) => (
            <DepartmentCard key={department.slug} department={department} index={index} />
          ))}
        </ul>
      </div>
    </PageLayout>
  )
}
