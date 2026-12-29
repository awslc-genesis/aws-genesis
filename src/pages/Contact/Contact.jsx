import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ArrowDown } from 'lucide-react'

import DitherClouds from '@/components/animations/DitherClouds'
import SplitWords from '@/components/common/SplitWords'
import TransitionLink from '@/components/common/TransitionLink'
import { CLUB_EMAIL } from '@/config/contact'
import Footer from '@/components/layout/Footer'
import Navbar from '@/components/layout/Navbar'
import PageLayout from '@/components/layout/PageLayout'
import { ContactForm } from '@/features/contact'
import useReveal from '@/hooks/useReveal'
import { isCoarsePointer } from '@/utils/motion'
import { onPageReveal } from '@/utils/pageReveal'
import Seo from '@/components/common/Seo'
import { pageTitle } from '@/config/seo'

gsap.registerPlugin(useGSAP)

export default function Contact() {
  const [search] = useSearchParams()
  return search.get('topic') === 'partnership' ? <PartnershipInquiry /> : <GeneralContact />
}

function PartnershipInquiry() {
  return (
    <PageLayout title="Partner with Genesis">
      <Seo
        title={pageTitle('Partner with Genesis')}
        path="/contact"
        description="Propose a workshop, campus event or community project with AWS Learning Club – Genesis at Tarlac State University."
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 page-gutters pt-16 pb-24 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] lg:gap-20 lg:pb-36">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="type-h2 pb-[0.1em]">
            Partner with <span className="text-genesis-gradient type-accent">Genesis</span>
          </h2>
          <p className="type-lede mt-6 max-w-[36ch] text-ink/70">
            Tell us what your organization wants to do with our students. We’ll review your idea and reply by email.
          </p>
        </div>
        <ContactForm partnership />
      </div>
    </PageLayout>
  )
}

// Contact page: a cloud hero with one big line, then a "Get in touch" section
// with the message written like a new email in a mail app.
function GeneralContact() {
  const root = useRef(null)
  useReveal(root)

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const intro = gsap
          .timeline({ defaults: { ease: 'expo.out' }, paused: true })
          .from('[data-hero-kicker]', { autoAlpha: 0, y: 12, duration: 0.8 })
          .from('[data-hero-title] [data-word]', { yPercent: 115, duration: 1.4, stagger: 0.07 }, '-=0.6')
          .from('[data-hero-after]', { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.08 }, '-=0.9')
        return onPageReveal(() => intro.play())
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative bg-ink">
      <Seo
        title={pageTitle('Contact')}
        path="/contact"
        description="Contact AWS Learning Club – Genesis at Tarlac State University about joining the club, hosting a workshop, speaking at an event or partnering with us."
      />
      <Navbar tone="dark" />
      <main className="paper-panel overflow-hidden">
        {/* Hero: the headline on open sky, with a band of drifting clouds
            below it, so the clouds never sit behind the text. */}
        <section className="relative flex min-h-[100svh] flex-col bg-white" aria-labelledby="contact-title">
          <div className="relative z-10 flex flex-col page-gutters pt-28 lg:pt-[18svh]">
            <p data-hero-kicker className="type-label text-ink/60">
              We are listening
            </p>
            <h1 id="contact-title" data-hero-title className="type-display mt-4 max-w-[14ch]">
              <SplitWords text="Tell us about" />{' '}
              <SplitWords
                text="your idea."
                wordClassName="text-genesis-gradient type-accent pb-[0.15em]"
                maskClassName="-mb-[0.15em]"
              />
            </h1>
            <p data-hero-after className="type-lede mt-6 max-w-[44ch] text-ink/70">
              Partnerships, talks, workshops or a question about joining. Genesis reads every message. No idea too
              early, no question too small.
            </p>
            <div data-hero-after className="mt-7">
              <a href="#get-in-touch" className="btn btn-dark">
                Write to us <ArrowDown aria-hidden="true" />
              </a>
            </div>
          </div>
          {/* The band's sky is see-through and it tucks up under the hero copy,
              so the clouds sit higher without covering the text. */}
          <div className="relative -mt-10 min-h-[16rem] flex-1 overflow-hidden sm:-mt-32">
            <div className="absolute inset-0">
              <DitherClouds transparent cellSize={isCoarsePointer() ? 2 : 3} />
            </div>
            {/* Fades the clouds into the cream sheet below: a tall band with
                eased stops so there is no visible edge where the fade begins. */}
            <div
              className="cloud-paper-fade pointer-events-none absolute inset-x-0 bottom-0 h-[26%]"
            />
          </div>
        </section>

        {/* The sheet: a small heading on the left, the fields on the right. */}
        <section
          id="get-in-touch"
          aria-labelledby="get-in-touch-title"
          className="grid scroll-mt-20 gap-10 page-gutters pt-16 pb-24 sm:pt-24 sm:pb-36 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-20"
        >
          <div data-reveal className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="get-in-touch-title" className="type-h2 pb-[0.1em]">
              Get in <span className="text-genesis-gradient type-accent">touch.</span>
            </h2>
            <p className="type-lede mt-6 max-w-[32ch] text-ink/70">
              Email{' '}
              <a className="font-medium text-ink hover:text-ink/70" href={`mailto:${CLUB_EMAIL}`}>
                {CLUB_EMAIL}
              </a>{' '}
              or use the form. To become a member,{' '}
              <TransitionLink to="/join" className="font-medium text-ink hover:text-ink/70">apply here</TransitionLink>.
            </p>
          </div>
          <div data-reveal>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
