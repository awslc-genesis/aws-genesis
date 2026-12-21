import { useRef, useSyncExternalStore } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

import { PINNED, viewportHeight } from '@/utils/motion'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Short windows also need a free row so the header and ticket fit together.
const desktop = globalThis.matchMedia?.(`${PINNED} and (min-height: 600px) and (prefers-reduced-motion: no-preference)`)
const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')

function subscribe(update) {
  desktop?.addEventListener('change', update)
  reduced?.addEventListener('change', update)
  return () => {
    desktop?.removeEventListener('change', update)
    reduced?.removeEventListener('change', update)
  }
}

function getMode() {
  if (reduced?.matches) return 'static'
  return desktop?.matches ? 'pinned' : 'free'
}

export default function useEventStrip(events) {
  const root = useRef(null)
  const track = useRef(null)
  const mode = useSyncExternalStore(subscribe, getMode, () => 'static')

  useGSAP(
    () => {
      if (mode !== 'pinned') return
      const section = root.current
      const row = track.current
      // The max-content row includes both gutters. Floating captions can
      // extend past its edge, so keep them out of the scroll distance.
      const distance = () => Math.max(0, row.offsetWidth - window.innerWidth)
      const lead = () => viewportHeight() * 0.5
      const hold = () => viewportHeight() * 0.6

      // Hold the first ticket, travel one pixel sideways per pixel scrolled,
      // then leave the final ticket in view before the next section arrives.
      const setHeight = () => {
        const travel = distance()
        section.style.height = travel ? `${viewportHeight() + lead() + travel + hold()}px` : ''
      }
      setHeight()
      ScrollTrigger.addEventListener('refreshInit', setHeight)
      gsap.to(row, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: () => `top top-=${lead()}`,
          end: () => `+=${distance()}`,
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      })

      // The new section height also affects the triggers further down the page.
      let lastWidth = row.offsetWidth
      let timer = setTimeout(() => ScrollTrigger.refresh(), 50)
      const observer = new ResizeObserver(() => {
        if (row.offsetWidth === lastWidth) return
        lastWidth = row.offsetWidth
        clearTimeout(timer)
        timer = setTimeout(() => ScrollTrigger.refresh(), 50)
      })
      observer.observe(row)

      return () => {
        clearTimeout(timer)
        observer.disconnect()
        ScrollTrigger.removeEventListener('refreshInit', setHeight)
        section.style.height = ''
      }
    },
    { scope: root, dependencies: [mode, events], revertOnUpdate: true },
  )

  return { root, track, mode }
}
