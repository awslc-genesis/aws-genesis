import PageLayout from '@/components/layout/PageLayout'
import { JoinForm } from '@/features/join'
import { OPEN_TEAMS } from '@/features/join/fields'
import Seo from '@/components/common/Seo'
import { pageTitle } from '@/config/seo'

// Join page: the membership application, opened from Join Us in the hero and
// the spinning Become a Member button on the home page.
export default function Join() {
  return (
    <PageLayout title="Join Genesis">
      <Seo title={pageTitle('Join')} path="/join" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14 page-gutters pt-16 pb-24 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] lg:gap-20 lg:pb-36">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="type-h2 pb-[0.1em]">
            Become a <span className="text-genesis-gradient type-accent">Member</span>
          </h2>
          <p className="type-lede mt-6 max-w-[36ch] text-ink/70">
            {OPEN_TEAMS.length
              ? 'Tell us about yourself and the department you want to join.'
              : 'General membership is open. Department applications are currently closed.'}
          </p>
        </div>
        <JoinForm />
      </div>
    </PageLayout>
  )
}
