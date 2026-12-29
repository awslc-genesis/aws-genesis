import { useRef } from 'react'

import Seo, { JsonLd } from '@/components/common/Seo'
import Footer from '@/components/layout/Footer'
import Navbar from '@/components/layout/Navbar'
import { EventsSection } from '@/features/events'
import { TeamSection } from '@/features/team'
import { HOME_TITLE, ORGANIZATION, WEBSITE } from '@/config/seo'
import ClubIntro from './components/ClubIntro'
import HomeHero from './components/HomeHero'
import Membership from './components/Membership'
import Partnerships from './components/Partnerships'
import useHeroMotion from './hooks/useHeroMotion'
import useSectionMotion from './hooks/useSectionMotion'

export default function Home() {
  const root = useRef(null)
  const paused = useHeroMotion(root)
  useSectionMotion(root)

  return (
    <div className="relative bg-ink">
      <Seo title={HOME_TITLE} path="/" />
      <JsonLd data={{ '@graph': [ORGANIZATION, WEBSITE] }} />
      <Navbar tone="dark" />
      <main ref={root}>
        <HomeHero paused={paused} />

        {/* Let the hero stay in view before the paper rolls over it. */}
        <section
          id="about"
          data-panel
          className="relative z-10 mt-[60svh] min-h-svh bg-paper px-4 py-24 text-ink sm:px-10 sm:py-36"
          aria-label="About the club"
        >
          <div aria-hidden="true" className="home-panel-glow pointer-events-none absolute inset-x-0 overflow-hidden">
            <div data-panel-glow className="absolute inset-0 origin-bottom will-change-transform">
              <div className="panel-glow-fill absolute inset-0" />
            </div>
          </div>
          <ClubIntro />
          <EventsSection className="-mx-4 mt-(--home-section-gap) sm:-mx-10" />
          <TeamSection className="mt-(--home-section-gap)" />
          <Membership />
        </section>

        <Partnerships />
      </main>
      <Footer />
    </div>
  )
}
