import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import TransitionLink from '@/components/common/TransitionLink'
import { MENU_LINKS } from '@/config/navigation'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4'

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// tone: "light" for pages that start on a dark section (the home hero), so the
// header text is white; "dark" for pages that start on cream, so it is ink.
export default function Navbar({ tone = 'light' }) {
  const onCream = tone === 'dark'
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const timeline = useRef(null)
  const buttonRef = useRef(null)
  const firstLinkRef = useRef(null)
  const openedByKeyboard = useRef(false)
  const { pathname } = useLocation()

  // Open: the white panel wipes down from the top until it fills the screen,
  // then the links rise into place. Closing plays the same timeline backwards.
  useGSAP(
    () => {
      timeline.current = gsap
        // Once fully open, move focus into the menu for keyboard users only;
        // a mouse user would otherwise see the first link stuck highlighted.
        .timeline({
          paused: true,
          onComplete: () => openedByKeyboard.current && firstLinkRef.current?.focus({ preventScroll: true }),
        })
        .set('[data-menu]', { visibility: 'visible' })
        .fromTo(
          '[data-menu]',
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut' },
        )
        .from(
          '[data-menu-link]',
          { yPercent: 110, duration: 0.8, stagger: 0.06, ease: 'expo.out' },
          '-=0.35',
        )
    },
    { scope: root },
  )

  useEffect(() => {
    const tl = timeline.current
    if (!tl) return undefined
    const reduce = prefersReducedMotion()
    if (open) {
      if (reduce) tl.pause().progress(1)
      else tl.timeScale(1).play()
      const onKey = event => event.key === 'Escape' && setOpen(false)
      // Block page scrolling while the menu is open without hiding the
      // scrollbar (overflow: hidden would remove it and shift the layout).
      const menu = root.current.querySelector('[data-menu] nav')
      menu.scrollTop = 0
      const blockScroll = event => {
        // Let the menu itself scroll on short screens and when zoomed in.
        if (!menu.contains(event.target) || menu.scrollHeight <= menu.clientHeight) event.preventDefault()
      }
      window.addEventListener('keydown', onKey)
      window.addEventListener('wheel', blockScroll, { passive: false })
      window.addEventListener('touchmove', blockScroll, { passive: false })
      return () => {
        window.removeEventListener('keydown', onKey)
        window.removeEventListener('wheel', blockScroll)
        window.removeEventListener('touchmove', blockScroll)
      }
    }
    if (reduce) tl.pause().progress(0)
    else tl.timeScale(1.5).reverse()
    if (root.current?.querySelector('[data-menu]')?.contains(document.activeElement)) {
      buttonRef.current?.focus({ preventScroll: true })
    }
    return undefined
  }, [open])

  return (
    <>
      <header ref={root} className="absolute inset-x-0 top-0 z-50">
        <div className="relative z-[45] px-4 py-5 sm:px-10 sm:py-6">
          <TransitionLink
            to="/"
            onClick={() => setOpen(false)}
            className={`flex min-h-10 w-fit items-center rounded-full transition-colors duration-500 sm:min-h-11 ${focusRing} ${
              open || onCream ? 'text-ink focus-visible:outline-ink' : 'text-white focus-visible:outline-gold'
            }`}
          >
            <span className="flex flex-col leading-tight">
              <span className="type-small font-bold leading-tight">AWS Learning Club - Genesis</span>
              <span className={`type-fine ${open || onCream ? 'text-ink/70' : 'text-white/70'}`}>
                Tarlac State University
              </span>
            </span>
          </TransitionLink>
        </div>

        <div
          id="site-menu"
          data-menu
          inert={!open}
          className="invisible fixed inset-0 z-40 flex flex-col bg-white text-ink"
        >
          <nav aria-label="Main" className="mt-20 flex min-h-0 flex-1 flex-col items-center overflow-y-auto overscroll-contain px-4 pb-6 sm:mt-24">
            {/* Hovering (or keyboard-focusing) one link dims the others. */}
            <ul className="group/menu my-auto shrink-0 text-center">
              {MENU_LINKS.map((link, i) => (
                <li key={link.to} className="overflow-hidden">
                  {/* Each link closes the menu and plays the page transition. */}
                  <TransitionLink
                    ref={i === 0 ? firstLinkRef : undefined}
                    data-menu-link
                    to={link.to}
                    aria-current={pathname === link.to ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={`inline-flex min-h-11 items-center type-menu transition-opacity duration-300 group-hover/menu:opacity-20 group-has-[a:focus-visible]/menu:opacity-20 hover:!opacity-100 focus-visible:!opacity-100 focus-visible:outline-ink ${focusRing}`}
                  >
                    {link.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* Outside the header on purpose: the header is its own stacking context,
          which would stop the blend from seeing the page behind. With
          mix-blend-difference the white button reads white on dark sections and
          black on light ones (and splits cleanly across a boundary). */}
      <button
        ref={buttonRef}
        type="button"
        onClick={event => {
          // detail is 0 when the button is activated with Enter or Space.
          openedByKeyboard.current = event.detail === 0
          setOpen(v => !v)
        }}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className={`fixed top-5 right-4 z-[60] grid size-11 place-items-center bg-white text-black mix-blend-difference sm:top-6 sm:right-10 ${focusRing} focus-visible:outline-white`}
      >
        <span aria-hidden="true" className="relative block h-3 w-5">
          <span
            className={`absolute left-0 h-0.5 w-full bg-current transition-all duration-500 ${
              open ? 'top-[5px] rotate-45' : 'top-0.5'
            }`}
          />
          <span
            className={`absolute left-0 h-0.5 w-full bg-current transition-all duration-500 ${
              open ? 'top-[5px] -rotate-45' : 'top-2'
            }`}
          />
        </span>
      </button>
    </>
  )
}
