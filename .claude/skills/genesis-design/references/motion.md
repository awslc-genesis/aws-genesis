# Genesis motion

Motion on this site is slow, smooth and purposeful: content rises out of masks, panels slide
over pinned scenes, light floods in from below. It never bounces for its own sake, never
blocks reading, and turns off completely for people who prefer reduced motion.

Libraries: **GSAP + ScrollTrigger** via `useGSAP` (`@gsap/react`) for anything tied to scroll
or sequencing; plain CSS transitions for hovers; `tw-animate-css` for Radix open/close; `motion`
(`motion/react`) only appears inside the vendored React Bits CircularText. GSAP is the house
tool for new work — don't mix the two in one component.

## Contents
1. Ground rules
2. Timing and easing
3. Recipes (reveal, mask rise, word brighten, scrubbed entrance)
4. Page intros and transitions
5. Pinned vs free (desktop vs touch)
6. ScrollTrigger pitfalls already solved here
7. Hover and press

---

## 1. Ground rules

- Always use `useGSAP(() => {…}, { scope: ref })` so selectors stay inside the component and
  everything is reverted on unmount. Register plugins at module top:
  `gsap.registerPlugin(ScrollTrigger, useGSAP)`.
- Put every animation inside a reduced-motion gate:
  ```js
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => { … })
  ```
  Menu/curtain timelines that must still *work* use `duration: reduce ? 0 : 0.9` instead.
- Target elements with `data-*` attributes (`data-reveal`, `data-word`, `data-feature-title`),
  not classes, so styling changes can't break animation.
- Animate `transform`, `opacity`/`autoAlpha`, `clip-path` and `filter` only. Add
  `will-change-transform` on large moving layers.
- Pause expensive things when unseen (DitherClouds `paused`, OptionWheel `paused`).

## 2. Timing and easing

| Purpose | Ease | Duration |
|---|---|---|
| Content entering (reveal, mask rise) | `expo.out` | 1.0–1.4s, stagger 0.06–0.12 |
| Curtains, menu wipe (in-and-out) | `expo.inOut` | 0.7–0.9s (close at `timeScale(1.5)`) |
| Scroll-scrubbed entrances | `power2.out` or `none`, `scrub: 0.6` | — |
| Playful pop (AWS logo) | `back.out(1.7)` | scrubbed |
| CSS hovers | `--ease-out` `cubic-bezier(0.22,1,0.36,1)` | 200–300ms (colour), 500–700ms (fills, photos) |
| Springy CSS | `--ease-spring` | sparingly |

Standard scroll start points: reveals `top 88%`; section headlines `top 75%`; list items
`top 80%`. Use `toggleActions: 'play none none reverse'` so things tuck back away when the
visitor scrolls up.

## 3. Recipes

**Generic reveal (inner pages).** Mark elements and call the hook — nothing else needed.

```jsx
const root = useRef(null)
useReveal(root)            // y: 50 → 0, fade, expo.out 1.1s, start 'top 88%'
<div ref={root}><section data-reveal>…</section></div>
```

**Mask rise (headlines).** The wrapper clips; the inner span slides up from below.

```jsx
<h2 className="type-h2 overflow-hidden pb-[0.1em]">
  <span data-line className="block">Meet the <span className="text-genesis-gradient type-accent">Leads</span></span>
</h2>
// gsap.from('[data-line]', { yPercent: 115, duration: 1.2, ease: 'expo.out', scrollTrigger: {…} })
```

For word-by-word, use `SplitWords` and animate `[data-word]` with `yPercent: 115, stagger: 0.08`.
The bottom padding (`pb-[0.08em]`–`[0.15em]`) keeps descenders and the gradient from clipping.

**Word brighten (statements).** Words start at 0.14 opacity and light up with scroll:

```js
gsap.fromTo(statement.querySelectorAll('[data-word]'), { opacity: 0.14 },
  { opacity: 1, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 45%', scrub: true } })
```

**Point sequence.** Label slides in from the left (`x: -12`), title mask-rises (offset 0.1),
body fades up (`y: 24`, offset 0.3) — see Home's `[data-feature]`.

**Scrubbed entrance.** For a block that should feel attached to the scroll (sponsor, CTA):
`gsap.from(el, { y: 80, autoAlpha: 0, ease: 'power2.out', scrollTrigger: { start: 'top 95%', end: 'top 60%', scrub: 0.6 } })`.

## 4. Page intros and transitions

- Route changes go through `TransitionLink` → `PageTransition`: the ink curtain wipes up
  (`clipPath inset(100% 0 0 0)` → `inset(0)`), the route swaps at the top of the page,
  `ScrollTrigger.refresh()` runs, then the curtain lifts.
- A page's **intro** must wait for the curtain, or it plays unseen. Build it paused and start
  it with `onPageReveal`, returning the canceller from the matchMedia callback:
  ```js
  const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
    .from('[data-hero-title] [data-word]', { yPercent: 115, duration: 1.4, stagger: 0.08 })
    .from('[data-hero-actions]', { autoAlpha: 0, y: 12, duration: 0.65 }, '-=0.75')
  const cancel = onPageReveal(() => intro.play())
  return cancel
  ```
- Don't add `scroll-behavior: smooth` to CSS. GSAP jumps the scroll to re-measure and smooth
  scrolling turns that into a glide that can strand the page at the top. In-page `#links` are
  already smoothed in JS.

## 5. Pinned vs free

Scroll-jacking (pinning, vertical-to-sideways) only happens on wide screens with a mouse.
Touch devices scroll natively; at most they get gentle snapping.

```js
import { PINNED, FREE, viewportHeight } from '@/utils/motion'
gsap.matchMedia().add({ desktop: PINNED, touch: FREE }, ({ conditions }) => {
  const { touch } = conditions
  …
})
```

The CSS mirrors are the `pinned:` and `free:` variants. Prefer CSS `sticky` over GSAP `pin`
when it does the job (the hero and the Events strip are sticky, sized by GSAP). Size things
from `viewportHeight()` (stable `100svh`), not `window.innerHeight`.

Heavy visuals: use `isCoarsePointer()` to lighten WebGL on touch (`cellSize` 2 vs 3) and to
disable drag interactions that would steal page swipes.

## 6. ScrollTrigger pitfalls already solved here

- **Stale positions after layout changes.** When content above a trigger changes height
  (fonts loading, a form swapping to its receipt, cards added), triggers point at old spots.
  Home and Footer watch height with a `ResizeObserver` and debounce `ScrollTrigger.refresh()`
  (100–150ms), and treat heights changed *by* a refresh as the new baseline (listen to the
  `refresh` event) so refreshes don't loop. Copy that pattern for new dynamic-height sections.
- **Fonts.** `document.fonts?.ready.then(() => ScrollTrigger.refresh())` on pages with big type.
- **Mobile address bar.** `ScrollTrigger.config({ ignoreMobileResize: true })` is set globally;
  keep `svh` units.
- **Functional values.** Use `x: () => -distance()` and `invalidateOnRefresh: true` for anything
  measured from the layout.
- **Trigger on static elements.** Trigger on a wrapper that doesn't move (e.g. the footer's
  mask), not the element you are translating.

## 7. Hover and press

- Buttons press to `scale(0.97)` (built into `.btn`).
- Arrows: `ArrowUpRight` rotates 45° or nudges up-right; quiet-button arrows nudge down 2px;
  `.btn-turn` rotates to point down.
- Photos: grayscale → colour, optional `scale-[1.03]`, ~700ms `ease-out`.
- Menus/lists: hovering one item dims siblings to 20% (`group-hover/menu:opacity-20
  hover:!opacity-100`) — the navbar does this; use it only for large, short lists.
- Marquees pause on hover and under reduced motion.
- Keep hover changes to one or two properties; this site's hovers are calm.
