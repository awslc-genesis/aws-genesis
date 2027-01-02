import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { preloadRoute } from '@/routes/routeImports'
import { markCovered, markRevealed } from '@/utils/pageReveal'
import { TransitionContext } from './context'

gsap.registerPlugin(ScrollTrigger)

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// Waits two frames, so the newly rendered page has been laid out and painted.
const nextPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))

const pathKeyOf = to =>
  typeof to === 'string' ? to : `${to?.pathname ?? ''}${to?.search ?? ''}${to?.hash ?? ''}`

// Page transitions for the whole site. The first page shows straight away and
// its intro plays as soon as it mounts. Moving between pages: the current page
// gently fades out and lifts slightly, the route swaps behind it at the top of
// the page, then the new page fades in and rises into place. Pages start their
// intro animations as the new page begins entering (see utils/pageReveal).
export default function PageTransition({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const stage = useRef(null)
  const busy = useRef(false)
  const activeTween = useRef(null)

  // First load: nothing covers the page, so it counts as revealed right away.
  // Layout effects run child-first, so the page's intro is already waiting.
  useLayoutEffect(() => {
    markRevealed()
  }, [])

  useEffect(
    () => () => {
      activeTween.current?.kill()
      activeTween.current = null
    },
    [],
  )

  // navigate() resolves when the router has moved, but React may render the
  // new page a little later. This resolves once that page is in the DOM.
  const rendered = useRef(null)
  useLayoutEffect(() => {
    rendered.current?.()
    rendered.current = null
  }, [location.key])

  // Route change triggered by a link: fade out, swap, fade & rise in.
  const go = useCallback(
    async to => {
      if (busy.current) return
      const currentKey = location.pathname + location.search + location.hash
      if (pathKeyOf(to) === currentKey) {
        window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
        return
      }
      busy.current = true
      // Download the page while the current view fades out, not after.
      preloadRoute(to)
      const reduce = reducedMotion()
      const el = stage.current

      try {
        if (!reduce && el) {
          await new Promise(resolve => {
            activeTween.current?.kill()
            activeTween.current = gsap.to(el, {
              opacity: 0,
              y: -12,
              duration: 0.22,
              ease: 'power2.in',
              willChange: 'transform, opacity',
              onComplete: resolve,
              onInterrupt: resolve,
            })
          })
          gsap.set(el, { y: 0 })
        }

        markCovered()
        const pageRendered = new Promise(resolve => {
          rendered.current = resolve
        })
        await navigate(to)
        await pageRendered
        // Instant, so the refresh below measures the new page from the top.
        window.scrollTo({ top: 0, behavior: 'instant' })
        await nextPaint()
        ScrollTrigger.refresh()
        markRevealed()

        if (!reduce && el) {
          await new Promise(resolve => {
            activeTween.current?.kill()
            activeTween.current = gsap.fromTo(
              el,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                ease: 'expo.out',
                clearProps: 'transform,opacity,willChange',
                onComplete: resolve,
                onInterrupt: resolve,
              },
            )
          })
        } else if (el) {
          gsap.set(el, { clearProps: 'transform,opacity,willChange' })
        }
      } finally {
        rendered.current = null
        activeTween.current = null
        if (stage.current) {
          gsap.set(stage.current, { clearProps: 'transform,opacity,willChange' })
        }
        markRevealed()
        busy.current = false
      }
    },
    [location, navigate],
  )

  // A direct URL such as /#partners can load before the lazy route has
  // mounted its anchor. Wait for the page layout before positioning it.
  useEffect(() => {
    if (!location.hash) return
    const target = document.getElementById(location.hash.slice(1))
    if (!target) return
    let cancelled = false
    Promise.all([nextPaint(), document.fonts?.ready]).then(() => {
      if (!cancelled) target.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
    return () => { cancelled = true }
  }, [location.hash, location.pathname])

  // In-page links (href="#events" and the like) glide to their target. Done
  // here rather than with CSS `scroll-behavior: smooth`, which would also
  // slow down GSAP's own scroll jumps and leave the page in the wrong place.
  useEffect(() => {
    const onClick = event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest?.('a[href^="#"]')
      const id = link?.getAttribute('href').slice(1)
      const target = id && document.getElementById(decodeURIComponent(id))
      if (!target) return
      event.preventDefault()
      target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Back/forward buttons change the route without a link: start the new page
  // at the top unless the browser is restoring a scroll position.
  const lastPath = useRef(location.pathname)
  useEffect(() => {
    if (lastPath.current === location.pathname) return
    lastPath.current = location.pathname
    if (!busy.current) requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [location.pathname])

  return (
    <TransitionContext.Provider value={{ go }}>
      <div className="min-h-svh bg-paper">
        <div ref={stage}>
          {children}
        </div>
      </div>
    </TransitionContext.Provider>
  )
}
