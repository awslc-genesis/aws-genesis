import PageLayout from '@/components/layout/PageLayout'
import { JoinForm } from '@/features/join'
import { OPEN_TEAMS } from '@/features/join/fields'
import Seo from '@/components/common/Seo'
import { CLUB_EMAIL } from '@/config/contact'
import { pageTitle } from '@/config/seo'

// Join page: the membership application, opened from Join Us in the hero and
// the spinning Become a Member button on the home page.
export default function Join() {
  return (
    <PageLayout title="Join Genesis">
      <Seo
        title={pageTitle('Join the Club')}
        path="/join"
        description="Register as a member of AWS Learning Club – Genesis at Tarlac State University and check which departments are accepting applications."
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 page-gutters pt-12 pb-20 sm:pt-16 sm:pb-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] lg:gap-16 lg:pb-32 xl:gap-20">
        <div className="grid gap-8 sm:grid-cols-2 sm:items-start lg:sticky lg:top-24 lg:grid-cols-1 lg:gap-0 lg:self-start">
          <div>
            <p className="type-label inline-flex items-center gap-2 text-ink/60">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-ember" />
              {OPEN_TEAMS.length ? 'Membership & departments open' : 'General membership open'}
            </p>
            <h2 className="type-h2 mt-4 pb-[0.1em]">
              Become a <span className="text-genesis-gradient type-accent">Member</span>
            </h2>
            <p className="type-lede mt-6 max-w-[34ch] text-ink/70">
              General membership is open. {OPEN_TEAMS.length
                ? 'You can also apply to a department below.'
                : 'Department applications are currently closed.'}
            </p>
          </div>
          <div className="max-w-[38ch] border-t border-ink/10 pt-6 sm:mt-1 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8 lg:mt-8 lg:border-t lg:border-l-0 lg:pt-6 lg:pl-0">
            <p className="type-label text-ink/55">Privacy</p>
            <p className="type-small mt-2 text-ink/65">
              Anyone with the link to our registration spreadsheet can read your answers, including your email and Facebook profile.
              {' '}For privacy questions,{' '}
              <a
                href={`mailto:${CLUB_EMAIL}`}
                className="font-medium text-ink transition-colors hover:text-ink/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                email the club
              </a>{' '}
              before submitting.
            </p>
          </div>
        </div>
        <JoinForm />
      </div>
    </PageLayout>
  )
}
