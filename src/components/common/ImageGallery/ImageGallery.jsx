import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'

const control = 'grid size-11 shrink-0 cursor-pointer place-items-center transition-colors hover:bg-paper/15 focus-visible:outline-2 focus-visible:outline-paper'
const number = value => String(value).padStart(2, '0')

// Each section supplies its own preview. Only load full images when opened.
export default function ImageGallery({ title, images, children }) {
  const dialog = useRef(null)
  const [index, setIndex] = useState(null)
  const image = images[index]

  const isOpen = index !== null
  useEffect(() => {
    if (isOpen) dialog.current.showModal()
  }, [isOpen])

  function step(direction) {
    setIndex(current => (current + direction + images.length) % images.length)
  }

  return (
    <>
      {children(setIndex)}
      <dialog
        ref={dialog}
        aria-label={title}
        className="image-viewer m-auto size-full max-h-none max-w-none bg-ink text-paper backdrop:bg-ink"
        onClose={() => setIndex(null)}
        onKeyDown={event => {
          if (event.key === 'ArrowRight') step(1)
          if (event.key === 'ArrowLeft') step(-1)
        }}
      >
        <div className="flex h-full flex-col gap-3 px-4 py-3 sm:px-10 sm:py-6">
          <div className="flex items-center justify-between gap-4">
            <p className="type-label">{title}</p>
            <button type="button" aria-label="Close gallery" className={control} onClick={() => dialog.current.close()}>
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          {image && (
            <>
              <img
                key={image.src}
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                className="min-h-0 w-full flex-1 object-contain"
              />
              <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
                <button type="button" className={control} aria-label="Previous image" onClick={() => step(-1)}>
                  <ArrowLeft aria-hidden="true" className="size-5" />
                </button>
                <p aria-live="polite" aria-atomic="true" className="type-small text-center">
                  <span className="type-label block text-paper/65 tabular-nums">
                    {number(index + 1)} / {number(images.length)}
                  </span>
                  {image.caption ?? <span className="sr-only">{image.alt}</span>}
                </p>
                <button type="button" className={control} aria-label="Next image" onClick={() => step(1)}>
                  <ArrowRight aria-hidden="true" className="size-5" />
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  )
}
