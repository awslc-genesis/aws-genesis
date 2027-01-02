import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'

import DitherClouds from '@/components/animations/DitherClouds'
import SplitWords from '@/components/common/SplitWords'
import TransitionLink from '@/components/common/TransitionLink'
import OptionWheel from '@/components/ui/option-wheel'
import { isCoarsePointer } from '@/utils/motion'
import { AWS_SERVICES } from '../services'

// Place the wheel between the middle and front banks of clouds.
const CLOUD_LAYERS = [
  { banks: ['far'], className: 'z-0', transparent: false },
  { banks: ['mid'], className: 'z-10', transparent: true },
  { banks: ['front'], className: 'z-30', transparent: true },
]

const HERO_CLOUD = [
  'var(--color-genesis-deep)',
  'var(--color-genesis)',
  'var(--color-ember)',
  'var(--color-genesis-light)',
]

export default function HomeHero({ paused }) {
  const clouds = useRef([])
  const wheelBox = useRef(null)

  function disturbClouds() {
    const box = wheelBox.current?.getBoundingClientRect()
    if (!box?.width) return
    const x = box.right - box.width * 0.2
    const y = box.top + box.height / 2
    clouds.current.forEach(layer => layer?.disturb(x, y))
  }

  return (
    <section id="home" className="sticky top-0 h-svh overflow-hidden text-ink" aria-labelledby="hero-title">
      {CLOUD_LAYERS.map((layer, i) => (
        <div
          key={layer.banks[0]}
          data-hero-veil
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 origin-top ${layer.className}`}
        >
          <DitherClouds
            ref={el => {
              clouds.current[i] = el
            }}
            cloud={HERO_CLOUD}
            speed={0.45}
            calm
            banks={layer.banks}
            transparent={layer.transparent}
            paused={paused}
            cellSize={isCoarsePointer() ? 2 : 3}
          />
        </div>
      ))}

      <div
        ref={wheelBox}
        data-hero-wheel
        className="absolute top-0 right-0 bottom-[14%] z-20 hidden w-[min(44vw,40rem)] home-wheel-mask lg:block"
      >
        <OptionWheel
          items={AWS_SERVICES}
          aria-label="AWS cloud services"
          side="right"
          loop
          autoPlay={1000}
          paused={paused}
          fontSize={2.4}
          inset={64}
          fade={0.14}
          minOpacity={0.2}
          blur={1.2}
          textColor="var(--wheel-muted)"
          activeColor="var(--color-genesis)"
          onChange={disturbClouds}
          className="h-full w-full"
        />
      </div>

      <div
        data-hero-content
        className="pointer-events-none relative z-40 mx-auto flex h-full w-full max-w-5xl flex-col px-4 pt-28 pb-10 sm:px-10 sm:pb-14 lg:pt-(--home-section-gap)"
      >
        <h1 id="hero-title" data-hero-title className="type-display">
          <span className="block">
            <span className="mr-[0.1em] inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span data-word className="inline-block pr-[0.1em] font-semibold">
                Let’s make
              </span>
            </span>
          </span>
          <span className="block text-[1.22em] leading-[0.98]">
            <SplitWords
              text="history"
              wordClassName="text-genesis-gradient font-serif italic font-medium tracking-[-0.03em] [font-optical-sizing:auto] pr-[0.12em] pb-[0.28em]"
              maskClassName="-mb-[0.28em]"
            />
          </span>
        </h1>
        <div data-hero-actions className="pointer-events-auto mt-7 w-fit">
          <div className="flex flex-wrap gap-2">
            <TransitionLink to="/join" className="btn btn-dark">
              Join Us <ArrowRight aria-hidden="true" />
            </TransitionLink>
            <a href="#events" className="btn btn-quiet btn-turn">
              Explore events <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
