import { ArrowUpRight, Images, Maximize2 } from 'lucide-react'

import ImageGallery from '@/components/common/ImageGallery'

const eventDate = new Intl.DateTimeFormat('en-US', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila',
})

function Photo({ image, onClick, more = 0, cover = false }) {
  const { src, width, height } = image.preview ?? image
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-sand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      aria-label={more ? `View ${more} more photos` : `Enlarge photo. ${image.alt}`}
    >
      <img
        src={src} width={width} height={height} alt={image.alt} loading="lazy"
        className="size-full object-cover grayscale transition-[filter] duration-700 group-hover:grayscale-0 group-focus-visible:grayscale-0"
      />
      {cover && (
        <span className="absolute right-4 bottom-4 grid size-11 place-items-center bg-ink text-paper">
          <Maximize2 aria-hidden="true" className="size-4" />
        </span>
      )}
      {more > 0 && (
        <span className="type-body absolute inset-0 flex items-center justify-center gap-2 bg-ink/65 font-medium text-paper">
          <Images aria-hidden="true" className="size-5" /> +{more}
        </span>
      )}
    </button>
  )
}

function Memory({ memory }) {
  const { title, date, location, story, photos, post } = memory
  return (
    <ImageGallery title={title} images={photos}>
      {open => (
        <article className="mt-10 grid items-center gap-8 sm:mt-14 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div data-reveal>
            <Photo image={photos[0]} onClick={() => open(0)} cover />
          </div>
          <div data-reveal>
            <p className="type-label text-ink/60">
              <time dateTime={date}>{eventDate.format(new Date(date))}</time> · {location}
            </p>
            <h4 className="type-statement mt-4">{title}</h4>
            <p className="type-body mt-5 max-w-[48ch] text-ink/70">{story}</p>
            <a
              className="type-body group mt-4 inline-flex min-h-11 items-center gap-2 hover:text-ink/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              href={post} target="_blank" rel="noreferrer"
            >
              View post on Facebook
              <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
            </a>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
              {photos.slice(1, 4).map((photo, i) => (
                <Photo
                  key={photo.src}
                  image={photo}
                  onClick={() => open(i + 1)}
                  more={i === 2 && photos.length > 4 ? photos.length - 3 : 0}
                />
              ))}
            </div>
          </div>
        </article>
      )}
    </ImageGallery>
  )
}

export default function TeamHighlights({ memory }) {
  return (
    <section id="memories" aria-labelledby="memories-heading" aria-hidden={!memory} className="mt-24 scroll-mt-24 sm:mt-32">
      <h3 id="memories-heading" data-reveal className="type-h2">
        Projects &amp; <span className="text-genesis-gradient type-accent">memories</span>
      </h3>
      {memory ? <Memory memory={memory} /> : (
        <div data-reveal className="mt-10 h-44 border border-ink/10 bg-white sm:h-64" />
      )}
    </section>
  )
}
