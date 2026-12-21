import { PARTNERS } from '../partners'

// Every wordmark is flattened to one colour so the strip reads as one set:
// white for dark backgrounds, or near-black ink for light ones.
const TONES = {
  light: 'opacity-60 brightness-0 invert hover:opacity-100',
  dark: 'opacity-80 brightness-0 hover:opacity-100',
}

function LogoRow({ hidden = false, tone }) {
  return (
    <ul className="flex shrink-0 items-center gap-16 pr-16 aria-hidden:pointer-events-none sm:gap-24 sm:pr-24" aria-hidden={hidden || undefined}>
      {PARTNERS.map(partner => (
        <li key={partner.name} className="flex h-7 shrink-0 items-center sm:h-9">
          <img
            src={partner.src}
            width={partner.width}
            height={partner.height}
            alt={hidden ? '' : partner.name}
            draggable="false"
            style={{ '--logo-scale': partner.scale ?? 1 }}
            className={`partner-logo w-auto transition-opacity duration-300 ${TONES[tone]}`}
          />
        </li>
      ))}
    </ul>
  )
}

// Load the small SVGs together so offscreen logos are ready as the track moves.
// Two identical rows let the track loop by one row without a visible seam.
// tone: "light" (white logos, for dark backgrounds) or "dark" (ink logos, for light ones).
export default function PartnersMarquee({ tone = 'light' }) {
  if (!PARTNERS.length) return null

  return (
    <section id="partners" aria-labelledby="partners-title" className="pt-24 sm:pt-36">
      <div className="page-gutters flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="partners-title" className="type-h2">
          Our <span className="text-genesis-gradient type-accent">Partners</span>
        </h2>
        <p className="type-body max-w-[32ch] text-ink/60 sm:pb-2">
          The companies and communities helping Genesis bring the cloud to campus.
        </p>
      </div>
      <div className="partners-marquee relative mt-10 overflow-hidden py-6 sm:mt-16">
        <div className="partners-marquee-track flex w-max">
          <LogoRow tone={tone} />
          <LogoRow hidden tone={tone} />
        </div>
      </div>
    </section>
  )
}
