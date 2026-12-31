import { ArrowUpRight } from 'lucide-react'

import logo from '@/assets/images/logo.webp'
import AwsLogo from '@/components/common/AwsLogo'
import SplitWords from '@/components/common/SplitWords'
import TransitionLink from '@/components/common/TransitionLink'
import { CLUB_STATEMENT, PILLARS } from '@/config/club'

// On wide screens the logo sits on the centre line while the pillars scroll past.
export default function ClubIntro() {
  return (
    <div data-about-split className="grid items-start gap-16 lg:grid-cols-[minmax(0,1fr)_min(42rem,38vw)] lg:gap-20">
      <div className="lg:sticky lg:top-28 lg:flex lg:h-[calc(100svh-16rem)] lg:flex-col lg:justify-end">
        <div className="relative flex flex-col gap-12 xl:flex-row xl:items-center">
          <div data-aws-logo className="w-[min(38vw,10rem)] shrink-0 origin-bottom self-center text-aws-ink will-change-transform lg:w-[min(14vw,15rem)] lg:origin-bottom-left lg:self-auto xl:absolute xl:top-1/2 xl:left-[calc(50vw-2.5rem-min(5vw,6rem))] xl:w-[min(10vw,12rem)] xl:-translate-y-1/2 xl:origin-center">
            <AwsLogo className="h-auto w-full" />
          </div>
          <h2 data-about-title className="type-h1 whitespace-nowrap">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-about-line className="block text-ink/35">
                It’s Always
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.12em]">
              <span data-about-line className="block">
                Day <span className="text-genesis-gradient type-accent">One</span>
              </span>
            </span>
          </h2>
        </div>
      </div>

      <div>
        <p data-statement className="type-statement">
          <SplitWords text={CLUB_STATEMENT} />
        </p>

        <ul data-features className="mt-24 sm:mt-36">
          {PILLARS.map((feature, i) => (
            <li key={feature.title} data-feature className="py-14 sm:py-20">
              <p data-feature-label className="type-label text-ink/55">
                No.{String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="type-h2 mt-8 overflow-hidden pb-[0.1em]">
                <span data-feature-title className="block">
                  {feature.title}
                </span>
              </h3>
              <p data-feature-body className="type-body mt-6 max-w-[40ch] text-ink/60">
                {feature.body}
              </p>
            </li>
          ))}
        </ul>
        <TransitionLink
          to="/about#vulpes"
          className="group flex items-center gap-4 border-y border-ink/10 py-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <img src={logo} width="500" height="500" loading="lazy" alt="" className="size-16 sm:size-20" />
          <span>
            <span className="type-label block text-ink/60">Behind the logo</span>
            <span className="type-h3 mt-1 block">Meet Vulpes</span>
          </span>
          <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="ml-auto size-6 transition-[rotate,color] duration-300 group-hover:text-ember group-focus-visible:text-ember motion-safe:group-hover:rotate-45 motion-safe:group-focus-visible:rotate-45" />
        </TransitionLink>
      </div>
    </div>
  )
}
