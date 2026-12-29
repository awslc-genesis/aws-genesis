import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'

import DitherClouds from '@/components/animations/DitherClouds'
import TechText from '@/components/animations/TechText'
import TransitionLink from '@/components/common/TransitionLink'
import { NAV_LINKS, PARTNERSHIP_LINK } from '@/config/navigation'
import { isCoarsePointer } from '@/utils/motion'
import { FOOTER_TONES } from './footerTones'
import useFooterMotion from './useFooterMotion'

const COLUMNS = [
  { title: 'Club', links: NAV_LINKS.slice(0, 3) },
  { title: 'Get involved', links: [...NAV_LINKS.slice(3), PARTNERSHIP_LINK] },
]

const DEVELOPERS = [
  { name: '3stannn', portfolio: 'https://thristanbumagat.vercel.app/' },
  { name: 'sudo-paoo', portfolio: 'https://kingpaolofranco.dev/' },
  { name: 'Lifra.devs', portfolio: 'https://lifradevs.com/' },
]

const YEAR = new Date().getFullYear()

export default function Footer({ tone = 'light' }) {
  const t = FOOTER_TONES[tone] ?? FOOTER_TONES.light
  const linkClass = `inline-flex min-h-11 items-center rounded-sm transition-colors sm:min-h-8 focus-visible:outline-2 focus-visible:outline-offset-4 ${t.link}`
  const root = useRef(null)
  useFooterMotion(root)

  return (
    // Pulled up under the rounded bottom of the section above, so the
    // footer's background shows in its corners.
    <footer ref={root} className={`relative z-[5] -mt-16 overflow-hidden pt-16 ${t.footer}`}>
      <div className="page-gutters pt-16 sm:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-12">
          <div className="col-span-2 md:col-span-1">
            <p className="type-h3">Start your Day One</p>
            <p className={`type-caption mt-3 max-w-[38ch] ${t.lede}`}>
              Learn the cloud with peers at Tarlac State University. Every builder starts somewhere.
            </p>
            <TransitionLink to="/join" className={`btn mt-6 ${t.button}`}>
              Join the club <ArrowUpRight aria-hidden="true" />
            </TransitionLink>
          </div>

          {COLUMNS.map(column => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className={`type-label ${t.label}`}>{column.title}</h2>
              <ul className="type-caption mt-4 sm:space-y-1">
                {column.links.map(link => (
                  <li key={link.to}>
                    <TransitionLink to={link.to} className={linkClass}>
                      {link.label}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <section id="developers" aria-labelledby="developers-title" className="col-span-2 scroll-mt-36 md:col-span-1">
            <h2 id="developers-title" className={`type-label ${t.label}`}>Developers</h2>
            <ul className="type-caption mt-4 flex flex-wrap gap-x-6 md:block md:space-y-1">
              {DEVELOPERS.map(({ name, portfolio }) => (
                <li key={name}>
                  <a href={portfolio} target="_blank" rel="noreferrer" className={`group gap-1.5 ${linkClass}`}>
                    {name}
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-300 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* TechText scales its canvas to fit this box. The 900px size is an upper bound. */}
        <div
          data-footer-mask
          className="mt-8 footer-wordmark-mask sm:mt-12"
          aria-hidden="true"
        >
          <div data-footer-mark className="relative aspect-[3.2/1] w-full">
            <TechText
              text="Genesis"
              fontWeight={600}
              fontSize={900}
              color={t.mark}
              accentColor={t.accent}
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={0}
              intro="none"
              introDuration={2}
              clickKick
              guides={false}
              bleed={240}
            />
          </div>
        </div>
      </div>

      {/* Keep the letters draggable beneath the transparent clouds. */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(11rem,32vw,28rem)]"
        aria-hidden="true"
      >
        <DitherClouds transparent cloud={t.cloud} cellSize={isCoarsePointer() ? 2 : 3} speed={0.8} />
        <div className={`absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t ${t.fade} to-transparent`} />
      </div>

      <div className="relative page-gutters py-6">
        <div className={`type-caption flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${t.meta}`}>
          <span>© {YEAR} AWS Learning Club – Genesis</span>
          <span>Tarlac State University · Tarlac City</span>
        </div>
      </div>
    </footer>
  )
}
