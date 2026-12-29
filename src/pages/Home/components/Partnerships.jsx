import { ArrowUpRight } from 'lucide-react'

import AwsLogo from '@/components/common/AwsLogo'
import SplitWords from '@/components/common/SplitWords'
import TransitionLink from '@/components/common/TransitionLink'
import { PARTNERSHIP_LINK } from '@/config/navigation'
import PartnershipArtwork from './PartnershipArtwork'

function PrincipalSponsor() {
  return (
    <section
      id="principal-sponsor"
      aria-labelledby="sponsor-title"
      className="mt-28 scroll-mt-28 page-gutters sm:mt-40"
    >
      <div className="flex items-center justify-between gap-6">
        <h2 id="sponsor-title" className="type-label text-ink/55">
          Principal Sponsor
        </h2>
        <p className="type-label text-ink/55">No.01</p>
      </div>

      <div data-sponsor className="mt-16 grid items-center gap-14 sm:mt-24 md:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div className="flex justify-center">
          <AwsLogo title="Amazon Web Services" className="h-auto w-[min(70vw,30rem)] max-w-full text-aws-ink" />
        </div>

        <div>
          <p className="type-h3">
            Building on the cloud that{' '}
            <span className="text-genesis-gradient type-accent">
              started it all
            </span>
          </p>
          <p className="type-body mt-6 max-w-[44ch] text-ink/60">
            Amazon Web Services powers Genesis with credits, training and mentorship, so every member can build
            on real cloud infrastructure.
          </p>
          <a
            href="https://aws.amazon.com"
            target="_blank"
            rel="noreferrer"
            className="type-body group mt-10 inline-flex min-h-11 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <span className="transition-colors group-hover:text-ink/70">
              Visit Amazon Web Services
            </span>
            <ArrowUpRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  )
}

function PartnershipInvitation() {
  return (
    <section id="partners" aria-labelledby="partners-title" className="page-gutters scroll-mt-28">
      <TransitionLink
        data-partnership
        to={PARTNERSHIP_LINK.to}
        aria-labelledby="partners-cta"
        aria-describedby="partners-description"
        className="group grid overflow-hidden bg-ink text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:grid-cols-[1.15fr_1fr]"
      >
        <div className="flex flex-col items-start justify-center px-6 py-8 sm:p-10 lg:p-14 xl:p-16">
          <p className="type-label flex items-center gap-2 text-paper/75">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-ember" />
            Open for partnerships
          </p>
          <h2 id="partners-title" className="type-h2 mt-6">
            <SplitWords text="Your org" />{' '}
            <SplitWords text="here." wordClassName="text-genesis-gradient type-accent pb-[0.15em]" maskClassName="-mb-[0.15em]" />
          </h2>
          <p id="partners-description" className="type-lede mt-5 max-w-[38ch] text-paper/75">
            Co-host a workshop with Genesis, give a talk or mentor a student project at Tarlac State University.
          </p>
          <span id="partners-cta" className="btn mt-8 bg-paper text-ink group-hover:bg-ember group-focus-visible:bg-ember">
            {PARTNERSHIP_LINK.label}
            <ArrowUpRight aria-hidden="true" className="transition-transform duration-300 motion-safe:group-hover:rotate-45" />
          </span>
        </div>

        <div aria-hidden="true" className="partnership-art pointer-events-none relative grid place-items-center">
          <span className="absolute inset-x-5 top-0 border-t border-dashed border-paper/25 md:inset-x-auto md:inset-y-5 md:left-0 md:border-t-0 md:border-l" />
          <span className="absolute top-0 left-0 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper" />
          <span className="absolute top-0 right-0 size-5 translate-x-1/2 -translate-y-1/2 rounded-full bg-paper md:top-auto md:right-auto md:bottom-0 md:left-0 md:-translate-x-1/2 md:translate-y-1/2" />
          <div data-partner-art className="aspect-[436/348] w-full max-w-sm md:max-w-[36rem]">
            <PartnershipArtwork />
          </div>
        </div>
      </TransitionLink>
    </section>
  )
}

export default function Partnerships() {
  return (
    <div className="paper-panel -mt-px pb-24 sm:pb-36">
      <PartnershipInvitation />
      <PrincipalSponsor />
    </div>
  )
}
