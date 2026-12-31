import { useState } from 'react'
import { ArrowUpRight, Maximize2 } from 'lucide-react'

import ImageGallery from '@/components/common/ImageGallery'
import { illustrations, stages } from './vulpesArt'

function LogoStudy() {
  const [selected, setSelected] = useState(stages.length - 1)
  const stage = stages[selected]
  const dark = stage.label === 'Character'

  return (
    <div data-reveal className="w-full max-w-xl justify-self-center lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center">
      <ImageGallery title="The making of Vulpes" images={stages}>
        {open => (
          <button
            type="button"
            onClick={() => open(selected)}
            aria-label={`Enlarge image. ${stage.caption}`}
            className={`vulpes-study group relative grid aspect-[6/5] w-full cursor-zoom-in place-items-center overflow-hidden border border-ink/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${dark ? 'bg-ink text-paper' : 'bg-sand/50 text-ink'}`}
          >
            <svg viewBox="0 0 600 500" fill="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full stroke-current">
              <g opacity=".22">
                <path d="M300 0V500 M0 250H600 M120 0V500 M480 0V500 M0 70H600 M0 430H600" />
                <circle cx="300" cy="250" r="180" />
                <circle cx="300" cy="250" r="211" strokeDasharray="3 6" />
              </g>
              <path d="M22 36H50 M36 22V50 M550 36H578 M564 22V50 M22 464H50 M36 450V478" opacity=".65" />
            </svg>
            <img
              src={stage.src}
              alt={stage.alt}
              width={stage.width}
              height={stage.height}
              loading={stage.label === 'Logo' ? 'lazy' : 'eager'}
              className={`absolute size-[80%] object-contain motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.025] ${dark ? 'mix-blend-lighten' : ''}`}
            />
            <Maximize2 aria-hidden="true" strokeWidth={1.5} className="absolute right-4 bottom-4 size-5 transition-colors group-hover:text-ember sm:right-6 sm:bottom-6" />
          </button>
        )}
      </ImageGallery>
      <div role="group" aria-label="Stages of the logo" className="mt-3 grid grid-cols-3 gap-2 sm:gap-4">
        {stages.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            className="type-label flex min-h-12 cursor-pointer items-center justify-center gap-1.5 border-b border-ink/15 text-ink/60 transition-colors hover:border-ink/50 hover:text-ink focus-visible:outline-2 focus-visible:outline-ink aria-pressed:border-ink aria-pressed:text-ink sm:gap-3"
          >
            <span aria-hidden="true" className={`type-fine tabular-nums ${i === selected ? 'text-genesis-dark' : ''}`}>
              {String(i + 1).padStart(2, '0')}
            </span>
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

function ArtistCredit() {
  return (
    <div className="mt-8 border-t border-ink/15 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="type-label text-ink/60">Character artist</p>
          <h3 className="type-h3 mt-1">@tri.arts4</h3>
        </div>
        <a className="btn btn-dark" href="https://www.tiktok.com/@tri.arts4" target="_blank" rel="noreferrer">
          Contact on TikTok <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
      <p className="type-small mt-4 text-ink/70">Check the artist’s profile for commission availability.</p>
      <ImageGallery title="Selected work by @tri.arts4" images={illustrations}>
        {open => (
          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-4">
            {illustrations.map(({ preview, alt }, i) => (
              <button
                key={preview.src}
                type="button"
                aria-label={`Enlarge illustration. ${alt}`}
                onClick={() => open(i)}
                className="group aspect-[5/4] cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <img
                  src={preview.src} alt={alt} width={preview.width} height={preview.height} loading="lazy"
                  className="size-full object-cover grayscale transition-[filter] duration-700 group-hover:grayscale-0 group-focus-visible:grayscale-0"
                />
              </button>
            ))}
          </div>
        )}
      </ImageGallery>
    </div>
  )
}

export default function Vulpes() {
  return (
    <section
      id="vulpes"
      aria-labelledby="vulpes-heading"
      className="mt-28 grid scroll-mt-24 gap-y-8 border-t border-ink/10 pt-12 sm:mt-40 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_min(42rem,45vw)] lg:gap-x-20 lg:gap-y-5"
    >
      <div data-reveal className="lg:col-start-2 lg:self-end">
        <p className="type-label text-ink/60">Behind the logo</p>
        <h2 id="vulpes-heading" className="type-h2 mt-4">
          Meet <span className="text-genesis-gradient type-accent">Vulpes</span>
        </h2>
        <p className="type-lede mt-6 max-w-[44ch]">
          Our mascot takes her name from the Latin word for fox. Look closely at the Genesis logo and you’ll see
          Tarlac State University’s fox peering over her glasses.
        </p>
      </div>
      <LogoStudy />
      <div data-reveal className="lg:col-start-2">
        <p className="type-body max-w-[52ch] text-ink/70">
          Club lead Kacey Francisco sketched the first design. Artist @tri.arts4 brought Vulpes to life with
          a confident gaze and a striped green scarf. TSU’s maroon and gold frame her in the finished logo.
        </p>
        <ArtistCredit />
      </div>
    </section>
  )
}
