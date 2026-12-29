import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function revealStatements() {
  gsap.utils.toArray('[data-statement]').forEach(statement => {
    gsap.fromTo(
      statement.querySelectorAll('[data-word]'),
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 45%', scrub: true },
      },
    )
  })
}

function revealClubIntro() {
  gsap.from('[data-about-line]', {
    yPercent: 115,
    duration: 1.3,
    stagger: 0.12,
    ease: 'expo.out',
    scrollTrigger: { trigger: '[data-about-split]', start: 'top 75%', toggleActions: 'play none none reverse' },
  })

  gsap.from('[data-aws-logo]', {
    scale: 0.25,
    yPercent: 45,
    rotate: -14,
    autoAlpha: 0,
    ease: 'back.out(1.7)',
    scrollTrigger: { trigger: '[data-about-split]', start: 'top 85%', end: 'top 15%', scrub: 0.6 },
  })

  gsap.utils.toArray('[data-feature]').forEach(feature => {
    gsap
      .timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: { trigger: feature, start: 'top 80%', toggleActions: 'play none none reverse' },
      })
      .from(feature.querySelector('[data-feature-label]'), { autoAlpha: 0, x: -12, duration: 0.8 })
      .from(feature.querySelector('[data-feature-title]'), { yPercent: 115, duration: 1.1 }, 0.1)
      .from(feature.querySelector('[data-feature-body]'), { autoAlpha: 0, y: 24, duration: 1 }, 0.3)
  })
}

export default function useSectionMotion(root) {
  useGSAP(
    () => {
      gsap.matchMedia(root).add('(prefers-reduced-motion: no-preference)', () => {
        revealStatements()
        revealClubIntro()

        gsap.from('[data-member-cta]', {
          y: 40,
          opacity: 0,
          ease: 'power2.out',
          scrollTrigger: { trigger: '[data-member-cta]', start: 'top 98%', end: 'top 78%', scrub: 0.6 },
        })

        gsap
          .timeline({
            defaults: { ease: 'expo.out' },
            scrollTrigger: { trigger: '[data-partnership]', start: 'top 90%', toggleActions: 'play none none reverse' },
          })
          .from('[data-partnership] [data-word]', { yPercent: 115, duration: 1.1, stagger: 0.07 })
          .from('[data-partner-art]', { rotate: -12, scale: 0.88, opacity: 0, duration: 1.35 }, 0)

        gsap.from('[data-sponsor]', {
          y: 80,
          opacity: 0,
          ease: 'power2.out',
          scrollTrigger: { trigger: '#principal-sponsor', start: 'top 95%', end: 'top 60%', scrub: 0.6 },
        })
      })
    },
    { scope: root },
  )
}
