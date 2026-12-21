import { useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

import { viewportHeight } from '@/utils/motion'
import { onPageReveal } from '@/utils/pageReveal'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Start the glow a quarter of a screen before the paper reaches the viewport.
// Measure the stationary wrapper to avoid compounding the transformed height.
const GLOW_LEAD = 0.25

function animateGlow(panel) {
  const glow = panel.querySelector('[data-panel-glow]')
  const startScale = () => {
    const box = glow.parentElement.getBoundingClientRect()
    const overlap = box.bottom - panel.getBoundingClientRect().top
    return gsap.utils.clamp(0, 1, (GLOW_LEAD * viewportHeight() + overlap) / box.height)
  }

  gsap.fromTo(
    glow,
    { scaleY: startScale },
    {
      scaleY: 1,
      ease: 'sine.inOut',
      scrollTrigger: {
        trigger: panel,
        start: `top ${100 + GLOW_LEAD * 100}%`,
        end: 'top top',
        scrub: 1.8,
        invalidateOnRefresh: true,
      },
    },
  )
}

export default function useHeroMotion(root) {
  const [paused, setPaused] = useState(false)

  useGSAP(
    () => {
      const panel = root.current.querySelector('[data-panel]')
      const mm = gsap.matchMedia(root)

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // The headline waits for the page curtain to lift.
        const intro = gsap
          .timeline({ defaults: { ease: 'expo.out' }, paused: true })
          .from('[data-hero-title] [data-word]', { yPercent: 115, duration: 1.4, stagger: 0.08 })
          .from('[data-hero-actions]', { autoAlpha: 0, y: 12, duration: 0.65 }, '-=0.75')

        gsap.to('[data-hero-content], [data-hero-wheel]', {
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top top', scrub: true },
        })
        animateGlow(panel)
        return onPageReveal(() => intro.play())
      })

      // From tablet width up the headline scrolls at the same speed as the page.
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
        const setY = gsap.quickSetter('[data-hero-content]', 'y', 'px')
        const follow = self => setY(-Math.min(self.scroll(), self.end))
        ScrollTrigger.create({
          start: 0,
          endTrigger: panel,
          end: 'top top',
          onUpdate: follow,
          onRefresh: follow,
        })
        return () => setY(0)
      })

      // Stop the WebGL layers and wheel once the panel covers them.
      ScrollTrigger.create({
        trigger: panel,
        start: 'top top',
        onEnter: () => setPaused(true),
        onLeaveBack: () => setPaused(false),
      })
    },
    { scope: root },
  )

  return paused
}
