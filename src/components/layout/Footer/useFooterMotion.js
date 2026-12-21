import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Watch the whole page once. A change above the footer (for example, a form
// switching to a shorter receipt) moves every trigger below it.
function observePageHeight() {
  let height = document.body.scrollHeight
  let timer
  const observer = new ResizeObserver(() => {
    const next = document.body.scrollHeight
    if (next === height) return
    height = next
    clearTimeout(timer)
    timer = setTimeout(() => ScrollTrigger.refresh(), 100)
  })
  observer.observe(document.body)

  // A refresh can change the events strip's height. Use its new dimensions
  // as the baseline so that we don't trigger a second refresh on mobile.
  const syncHeight = () => {
    clearTimeout(timer)
    height = document.body.scrollHeight
  }
  ScrollTrigger.addEventListener('refresh', syncHeight)

  // A font swap can move a heading without changing the page height.
  const refreshFonts = () => ScrollTrigger.refresh()
  document.fonts?.addEventListener('loadingdone', refreshFonts)

  return () => {
    document.fonts?.removeEventListener('loadingdone', refreshFonts)
    ScrollTrigger.removeEventListener('refresh', syncHeight)
    observer.disconnect()
    clearTimeout(timer)
  }
}

export default function useFooterMotion(root) {
  useGSAP(
    () => {
      gsap.matchMedia(root).add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-footer-mark]', {
          yPercent: 60,
          ease: 'none',
          // Trigger on the static mask: the moving wordmark would skew the end point.
          scrollTrigger: { trigger: '[data-footer-mask]', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
        })
      })

      return observePageHeight()
    },
    { scope: root },
  )
}
