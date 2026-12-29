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
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14 page-gutters pt-16 pb-24 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] lg:gap-20 lg:pb-36">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="type-h2 pb-[0.1em]">
            Become a <span className="text-genesis-gradient type-accent">Member</span>
          </h2>
          <p className="type-lede mt-6 max-w-[36ch] text-ink/70">
            General membership is open. {OPEN_TEAMS.length
              ? 'You can also apply to a department below.'
              : 'Department applications are currently closed.'}
          </p>
          <p className="type-small mt-6 max-w-[42ch] border-t border-ink/10 pt-6 text-ink/70">
            Anyone with the link to our registration spreadsheet can read your answers, including your email and Facebook profile.
            {' '}For privacy questions,{' '}
            <a href={`mailto:${CLUB_EMAIL}`} className="font-medium text-ink hover:text-ink/70 focus-visible:outline-2 focus-visible:outline-offset-4">
              email the club
            </a>{' '}
            before submitting.
          </p>
        </div>
        <JoinForm />
      </div>
    </PageLayout>
  )
}
