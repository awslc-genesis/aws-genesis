import { ArrowUpRight } from 'lucide-react'

import AwsLogo from '@/components/common/AwsLogo'
import { PartnersMarquee } from '@/features/partners'

function PrincipalSponsor() {
  return (
    <section
      data-sponsor
      aria-labelledby="sponsor-title"
      className="mt-28 page-gutters sm:mt-40"
    >
      <div className="flex items-center justify-between gap-6">
        <h2 id="sponsor-title" className="type-label text-ink/55">
          Principal Sponsor
        </h2>
        <p className="type-label text-ink/55">No.01</p>
      </div>

      <div className="mt-16 grid items-center gap-14 sm:mt-24 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div className="flex justify-center">
          <AwsLogo title="Amazon Web Services" className="h-auto w-[min(70vw,30rem)] text-aws-ink" />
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
            className="type-body group mt-10 inline-flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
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

export default function Partnerships() {
  return (
    <div className="paper-panel -mt-px pb-24 sm:pb-36">
      <PartnersMarquee tone="dark" />
      <PrincipalSponsor />
    </div>
  )
}
