import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import { cn } from '@/utils/cn'
import { leads } from '../data/leads'
import Portrait from './Portrait'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function MemberRow({ member }) {
  return (
    <li data-member className="grid gap-8 py-14 sm:py-20 lg:grid-cols-[minmax(0,3fr)_minmax(0,4fr)] lg:gap-16">
      <div>
        <Portrait person={member} className="w-full max-w-[22rem] lg:max-w-[30rem]" />
        <h3 className="type-h3 mt-6">{member.name}</h3>
        <p className="type-body mt-3 text-ink/60">
          {member.role}
          <br />
          {member.program}
        </p>
      </div>

      <blockquote data-member-quote className="type-h3">
        {member.quote}
      </blockquote>
    </li>
  )
}

// Meet the Team: a title row in the same style as Our Partners, then one row
// per member that rises in as it scrolls into view.
export default function TeamSection({ className }) {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({
            defaults: { ease: 'expo.out' },
            scrollTrigger: { trigger: root.current, start: 'top 75%', toggleActions: 'play none none reverse' },
          })
          .from('[data-team-line]', { yPercent: 115, duration: 1.2 })
          .from('[data-team-intro]', { opacity: 0, y: 20, duration: 1 }, 0.15)

        gsap.utils.toArray('[data-member]').forEach(row => {
          gsap
            .timeline({
              defaults: { ease: 'expo.out' },
              scrollTrigger: { trigger: row, start: 'top 80%', toggleActions: 'play none none reverse' },
            })
            .from(row, { y: 60, autoAlpha: 0, duration: 1.2 })
            .from(row.querySelector('[data-member-quote]'), { y: 30, autoAlpha: 0, duration: 1.2 }, 0.15)
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="team" aria-labelledby="team-title" className={cn('scroll-mt-24 text-ink', className)}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="team-title" className="type-h2 overflow-hidden pb-[0.1em]">
          <span data-team-line className="block">
            Meet the <span className="text-genesis-gradient type-accent">Leads</span>
          </span>
        </h2>
        <TransitionLink data-team-intro to="/team" className="btn btn-quiet -ml-3 self-start sm:-mr-3 sm:self-end">
          Explore all teams <ArrowUpRight aria-hidden="true" />
        </TransitionLink>
      </div>

      <ul className="mt-14 sm:mt-20 lg:ml-[25%]">
        {leads.map(member => (
          <MemberRow key={member.name} member={member} />
        ))}
      </ul>
    </section>
  )
}
