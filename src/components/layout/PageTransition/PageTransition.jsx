import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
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

// Page transitions for the whole site. The first page shows straight away and
// its intro plays as soon as it mounts. Moving between pages: a dark curtain
// wipes up from the bottom, the route changes behind it and the new page starts
// at the top, then the curtain carries on up and away. Pages start their intro
// animations as it lifts (see utils/pageReveal).
export default function PageTransition({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const curtain = useRef(null)
  const busy = useRef(false)
  const [phase, setPhase] = useState('idle') // 'idle' | 'moving'

  // First load: nothing covers the page, so it counts as revealed right away.
  // Layout effects run child-first, so the page's intro is already waiting.
  useLayoutEffect(() => {
    markRevealed()
  }, [])

  // navigate() resolves when the router has moved, but React may render the
  // new page a little later. This resolves once that page is in the DOM.
  const rendered = useRef(null)
  useLayoutEffect(() => {
    rendered.current?.()
    rendered.current = null
  }, [location.key])

  // Route change triggered by a link: cover, swap, uncover.
  const go = useCallback(
    async to => {
      if (busy.current) return
      if (to === location.pathname + location.search + location.hash) {
        window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
        return
      }
      busy.current = true
      // Download the page while the curtain comes down, not after.
      preloadRoute(to)
      const reduce = reducedMotion()
      setPhase('moving')
      await gsap
        .timeline()
        .set(curtain.current, { clipPath: 'inset(100% 0% 0% 0%)' })
        .to(curtain.current, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduce ? 0 : 0.7, ease: 'expo.inOut' })

      markCovered()
      const pageRendered = new Promise(resolve => { rendered.current = resolve })
      await navigate(to)
      await pageRendered
      // Instant, so the refresh below measures the new page from the top.
      window.scrollTo({ top: 0, behavior: 'instant' })
      await nextPaint()
      ScrollTrigger.refresh()
      markRevealed()

      await gsap
        .timeline()
        .to(curtain.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: reduce ? 0 : 0.8, ease: 'expo.inOut' })
      setPhase('idle')
      busy.current = false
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
      {children}

      <div
        ref={curtain}
        aria-hidden={phase === 'idle'}
        className={`page-curtain fixed inset-0 z-[90] flex flex-col bg-ink text-paper ${phase === 'idle' ? 'pointer-events-none invisible' : ''}`}
      >
        {/* Warm glow from the bottom edge, the site's ember palette. */}
        <div
          aria-hidden="true"
          className="ember-glow absolute inset-0"
        />

      </div>
    </TransitionContext.Provider>
  )
}
