---
name: genesis-design
description: "Design system for the AWS Learning Club – Genesis website (this repo) — ink-and-paper palette with one orange \"Genesis gradient\" accent, Inter Tight type scale (type-* utilities), square buttons, page gutters and section rhythm, the paper panel that tucks over the footer, forms, event cards and ticket stubs, and the GSAP scroll-reveal motion language. Use this skill whenever you add, restyle, fix or review anything visual in this site: a new page or section, a heading, button, link, card, form, badge, list, footer or navbar change, colours, spacing, responsive or mobile layout, animations or scroll effects — even if the request doesn't say \"design\" (e.g. \"add a sponsors section\", \"make the Team page\", \"the button looks off on mobile\", \"add an FAQ\")."
---

# Genesis design guidance

The site is the home of AWS Learning Club – Genesis at Tarlac State University. Its look is
**editorial and quiet**: near-black ink on warm paper, one family (Inter Tight), big tight
headlines, lots of empty space, square corners, black-and-white photos, and a single warm
orange gradient that marks the one word that matters in a heading. Motion is slow and
confident — things rise out of masks with `expo.out`, and nothing moves for visitors who ask
for reduced motion.

Everything new should look like it was always there. Before inventing anything, find the
nearest existing pattern (list below) and reuse it. The tokens and utilities live in
`src/styles/index.css`; change a value there, never with a one-off.

This repo descends from KDKZ's personal type system, but where the two disagree **this skill
wins inside this repo** — most visibly, buttons here are square, not pills.

Read the references when you need them:
- `references/components.md` — copy-ready markup for every recurring pattern (section title
  row, numbered points, resource grid, event row, ticket stub, badge, arrow link, forms, page
  openers). Read it before building a section or form.
- `references/motion.md` — GSAP conventions, the reveal/mask recipes, page transitions,
  pinned vs free scrolling and the ScrollTrigger pitfalls this site has already hit. Read it
  before adding any animation or scroll effect.

---

## 1. Colour

The palette is monochrome plus one warm accent. Resist adding colours; a new hue almost always
means the design is reaching for emphasis it should get from size or weight instead.

| Role | Value | How to use it |
|---|---|---|
| Ink | `--color-ink` `#0e0c11` → `bg-ink`, `text-ink` | All text on light surfaces, the dark button, the site canvas behind panels, page curtain |
| Paper | `--color-paper` `#f6f3ee` → `bg-paper` | Main page surface (cream). Text on ink uses `text-paper` |
| White | `bg-white` | *Raised* surfaces on paper only: inputs, form sheets, ticket stubs, the menu overlay, the Contact hero sky |
| Sand | `#e9e4dc` | Light footer only (a step deeper than paper so the rounded panel above reads) |
| Genesis gradient | `.text-genesis-gradient` (`--background-image-genesis`, fallback `#f07a22`) | The accent word in a heading, big event dates, initials. Text only, one accent per heading |
| Ember | `#f68a2c` | Small live signals: the "live" dot in badges, hover colour of event titles/arrows, separator dots, featured-banner CTA hover |
| Gold | `--color-gold` `#e2b25c` | Focus outline on the dark home hero only |
| AWS squid ink | `#232f3e` | The AWS logo, nothing else |
| Error | `text-red-700`, `aria-invalid:border-red-700` | Form errors only |

**Text tints are opacity steps of ink (or paper on dark)** — don't introduce greys:

| Tint | Use |
|---|---|
| `/35` | Dimmed headline line ("It's Always"), past-event dates, disabled tabs |
| `/40`–`/45` | Icons at rest, hints, counts, "· optional" |
| `/55` | Labels (`type-label`): column titles, "No.1", kickers, meta |
| `/60` | Secondary body copy under titles, meta lines |
| `/65`–`/70` | Ledes and intro paragraphs |
| `/75`–`/80` | Link text at rest in lists, notes |
| full | Headings and primary text |

Hairlines and borders are `border-ink/10` (dividers, grids) or `border-ink/15` (inputs,
choices), darkening to `/35`–`/50` on hover and full `ink` on focus/checked. Quiet fills are
`bg-ink/[0.06]`.

Photos are **grayscale until hovered or focused** (`grayscale group-hover:grayscale-0`, or
`.event-tilt`), with a ~700ms transition. Partner logos are flattened to one colour
(`brightness-0`, plus `invert` on dark).

The shadcn neutral variables (`--background`, `--primary`, `.dark`…) exist only because
shadcn installs them; site markup uses ink/paper directly. There is no dark mode.

## 2. Typography

One family: **Inter Tight** (loaded in `index.html`). Emphasis comes from size, weight and the
gradient — never a second font, never italics for emphasis.

Always use the `type-*` utilities instead of raw `text-[..]` sizes. Sizes are CSS variables
(`--fs-*`) so they're tuned in one place; fluid sizes only ever grow with the screen.

| Utility | Size | Weight / leading / tracking | Used for |
|---|---|---|---|
| `type-display` | `--fs-display` 32→76px | 700 / 1.02 / -0.04em | The hero headline, **once per page** |
| `type-h1` | same as display | 700 / 1.02 / -0.04em | Large page headline ("It's Always Day One"), big stats, 404 |
| `type-h2` | `--fs-headline` 32→60px | 700 / 1.02 / -0.04em, balance | Section titles ("Our Partners"), big numbered points |
| `type-statement` | `--fs-statement` 26→46px | 500 / 1.15 / -0.03em | Long editorial sentences (mission statement, vision) |
| `type-h3` | 24px | 500 / 1.15 / -0.02em, balance | Card and item titles, names, quotes, footer line |
| `type-lede` | 17→19px | 400 / 1.55 | Intro paragraph under a headline |
| `type-body` | 16px | 400 / 1.55, pretty | Body copy and links |
| `type-small` | 15px | 400 / 1.55 | Form labels (+`font-medium`), meta lines, choices |
| `type-label` | 14px | 500 / 1.55 | Kickers, column titles, "No.1", counts — sentence case, no tracking |
| `type-caption` | 14px | 400 / 1.55 | Footer links and meta |
| `type-fine` | 13px | 400 / 1.55 | Smallest text: hints, badges, step counters |

Rules of thumb:
- The bigger the type, the heavier and tighter. Only text above ~20px gets negative tracking;
  reading sizes stay 400 at 1.55 leading.
- Page weights are 400, 500, 600, 700 only.
- Labels are **sentence case without letter-spacing** — no uppercase eyebrow labels. The one
  exception is the spinning "BECOME A MEMBER" ring.
- Measure line length in `ch`: body `max-w-[40ch]`–`[52ch]`, ledes `[32ch]`–`[44ch]`,
  display headlines `max-w-[14ch]`, h3 statements `[28ch]`.
- Numbers that count or line up get `tabular-nums`; counters are zero-padded
  (`String(n).padStart(2, '0')` → "No.01", "03").
- Separate inline facts with a middot: `Hackathon · Tarlac City`.
- Use real typography in copy: curly apostrophes (`’`), en dashes for ranges (`15–16`).

**The accent word.** A heading may colour *one* word or short phrase with the gradient:

```jsx
<h2 className="type-h2">
  Our <span className="text-genesis-gradient type-accent">Partners</span>
</h2>
```

`type-accent` adds a hair of right padding so the gradient doesn't clip the last glyph. Big
gradient numbers (event dates) also need `px-[0.06em] leading-[1.15]` for the same reason.
Inside masked words (SplitWords), give the accent `pb-[0.15em]` and the mask `-mb-[0.15em]`.

## 3. Shape

**Square corners everywhere**: buttons, inputs, choice chips, cards, badges, step tabs, event
photos, banners, dropdowns (`rounded-none` where a library adds radius). Round only where a
thing is genuinely round:
- `rounded-full` — status dots, numbered step circles, the success check, ticket notches, the
  circular "Become a member" ring.
- `rounded-sm` — only as the focus-outline shape on text links.
- `rounded-[3px]` — checkboxes and the tiny member-size squares.
- The one big curve: page panels end in `rounded-b-[2.5rem] sm:rounded-b-[4rem]` and tuck over
  the footer (see Layout).

Shadows are almost absent. The only one is on floating menus:
`shadow-[0_12px_32px_-12px_rgb(0_0_0/0.25)]`. Structure comes from hairlines and space.

## 4. Layout and spacing

**Page frame.** Every page sits on an ink canvas; content lives on a paper panel whose rounded
bottom overlaps the footer (the footer is pulled up with `-mt-16 pt-16` so its colour shows in
the corners). Inner pages get this for free from `PageLayout`; Home and Contact build it by
hand because their heroes are custom.

```jsx
<PageLayout title="Sponsors">            {/* title → sr-only <h1> */}
  <div ref={root} className="px-4 py-24 sm:px-10 sm:py-36 lg:px-16">…</div>
</PageLayout>
```

Because PageLayout already renders the page's `<h1>` (screen-reader only), visible page
headings inside it are `<h2>` even when styled `type-display`.

**Gutters**: `px-4 sm:px-10 lg:px-16`. Full-bleed children cancel them (`-mx-4 sm:-mx-10`).

**Vertical rhythm** (generous on purpose — empty paper is part of the look):
- Page body padding: `py-24 sm:py-36` (or `pt-16 … sm:pt-24` under a page opener).
- Between major blocks: `mt-28 sm:mt-40`; between sibling sections: `mt-24 sm:mt-32`.
- Items in a numbered list: `py-14 sm:py-20`.
- Title → body: `mt-6`; kicker → title: `mt-4`; title row → content: `mt-10`–`mt-14 sm:mt-20`.
- Home uses screen-relative gaps (`mt-[20svh]`) between its big scenes.

**Heights** use `svh` (`h-svh`, `min-h-[60svh]`), never `vh`, so phones' address bars don't
shift layout.

**Recurring grids**
- Editorial split: `grid gap-14 lg:grid-cols-[minmax(0,1fr)_min(42rem,45vw)] lg:gap-20` — a
  label/visual on the left, the content column on the right. The left side often sticks:
  `lg:sticky lg:top-24 lg:self-start` (or `lg:top-28`).
- Form pages: `lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]` (Join) / `_minmax(0,2fr)` (Contact),
  sticky heading left, form right.
- Card grid with hairlines: `grid border-t border-l border-ink/10 sm:grid-cols-2 lg:grid-cols-3`,
  each cell `border-r border-b border-ink/10`.
- Lists of rows: `divide-y divide-ink/10 border-y border-ink/10`.
- Stats: `grid grid-cols-2 gap-x-8 gap-y-14 lg:grid-cols-4`.
- Always `minmax(0, …)` for text columns so long words can't blow out the grid.

**Breakpoints**: Tailwind defaults — `sm` 640, `md` 768, `lg` 1024, `xl` 1280. Design mobile
first; things stack below `lg`. Two custom variants mirror `src/utils/motion.js`:
`pinned:` (≥1024px with a fine pointer — scroll-jacking allowed) and `free:` (phones, tablets,
touch — native scrolling only).

**Touch targets**: links and buttons are at least `min-h-11` (44px) on touch; buttons are 46px.

## 5. Buttons and links

Buttons are global classes from `index.css`, not a component:

```jsx
<TransitionLink to="/join" className="btn btn-dark">Join Us <ArrowRight aria-hidden="true" /></TransitionLink>
<a href="#events" className="btn btn-quiet btn-turn">Explore events <ArrowRight aria-hidden="true" /></a>
```

- `.btn` — 46px tall, `px-[22px]`, square, 15px / 500, icon 16px, presses to `scale(0.97)`.
- `.btn-dark` — the primary action. **One per view.** On dark surfaces invert it
  (`bg-paper text-ink hover:bg-white`).
- `.btn-quiet` — the secondary beside it: ink text, faint fill on hover, arrow nudges down.
- `.btn-turn` — on a quiet button that jumps within the page: the arrow turns to point down.
- Disabled is grey (`#e4e4e4`), automatic via `:disabled`.
- A smaller variant is just `h-10` (e.g. "All events", the Contact submit).

Icons are **lucide-react**, always `aria-hidden="true"`:
- `ArrowRight` — go forward / submit / next step. `ArrowLeft` — back.
- `ArrowUpRight` — open another page or an external site; on hover it rotates 45° or nudges
  up-right (`group-hover:translate-x-0.5 group-hover:-translate-y-0.5`).
- `ArrowDown` — jump down the page.
- Inline link arrows use `strokeWidth={1.5}` and `size-4`/`size-3.5`.

**Links**
- Internal routes **must** use `TransitionLink` (from `@/components/common/TransitionLink`) so
  the curtain transition plays; a bare `<Link>` skips it.
- In-page jumps are plain `<a href="#id">`; `PageTransition` smooth-scrolls them. Give targets
  `scroll-mt-20`/`scroll-mt-28` so the menu bar doesn't cover them.
- External links: `target="_blank" rel="noreferrer"` with an `ArrowUpRight`.
- Text links hover by tint (`hover:text-ink/70`, or from `/75` to full), never underline.
- Whole-card links use `group` and change one thing on hover (fill to `bg-white/70`, title to
  ember, arrow rotation, photo to colour).

**Focus** is always visible and never removed: `focus-visible:outline-2
focus-visible:outline-offset-4 focus-visible:outline-ink` (`outline-gold` on the dark hero,
`outline-paper` on a dark footer, `-outline-offset-4` inside grid cells).

## 6. Site chrome

- **Navbar** (`components/layout/Navbar`): wordmark top-left (15px bold + "Tarlac State
  University" in `type-fine`), a square menu button top-right that uses `mix-blend-difference`
  so it reads on any background, and a full-screen white menu that wipes down with huge links
  (hovering one dims the rest). Pass `tone="dark"` on pages that start on paper or white.
  Links come from `src/config/navigation.js` — add pages there, not in the components.
- **Footer** (`components/layout/Footer`): CTA "Start your Day One" + two link columns, a giant
  "Genesis" wordmark (TechText) rising out of dithered clouds, meta line. `tone="light"`
  (sand, default) or `"dark"` (ink).
- **Page transition**: an ink curtain with an ember glow wipes up between pages.

## 7. Signature elements

These carry the brand; reuse them rather than inventing new decoration, and don't overuse them.

- **Genesis gradient word** in headings (above).
- **DitherClouds** — pixel-dithered WebGL clouds (hero, Contact, footer). Use
  `cellSize={isCoarsePointer() ? 2 : 3}` and `transparent` when layered; pause when hidden.
- **Ember glow** — the dark-to-orange-to-paper transitions (`.panel-glow-fill`, curtain glow,
  initials stand-in). Warmth enters from the bottom edge.
- **"No." numbering** — `type-label text-ink/55` "No.1"/"No.01" beside points, groups and the
  sponsor block.
- **Ticket stub** — dashed tear line with paper-coloured notches; the site's event motif.
- **Corner ticks** — 3px crop marks in resource cells.
- **TiltedCard** event photos — grayscale, tilt toward the pointer, flip to an ink back.
- **Day One** — the club's Amazon-inspired motif in copy ("It's Always Day One", "Start your
  Day One").

## 8. Forms

Shared pieces live in `components/common/FormFields` (`Field`, `Choices`, `INPUT_CLASS`,
`CHOICE_CLASS`, `FieldError`). Use them; see `references/components.md` for full markup.

- Inputs: white, square, `border-ink/15`, **16px text** (smaller makes iOS zoom), ink border on
  focus, red border when `aria-invalid`.
- Labels above fields in `type-small font-medium`; optional fields say "· optional" in `/40`.
  Required is the default and isn't marked.
- Choices are square chips that fill ink when checked.
- Errors: `type-small text-red-700` under the field, linked by `aria-describedby`; focus the
  first invalid field.
- Status messages go in a `role="status"` element. Failure copy reassures ("Your answers are
  still here, so please try again.").
- Success replaces the form with a receipt: ink check circle, `type-h3` sentence, body copy,
  a `type-fine` reference number.
- Every public form has the hidden "website" honeypot.

## 9. Writing on the page

- Short section titles may be title case ("Latest Events", "Our Partners", "Meet the Leads");
  everything else — labels, buttons, body, form text — is sentence case.
- Short, warm, plain. Talk to students: "Every builder starts somewhere." Avoid hype words.
- Buttons say what happens: "Join Us", "Register now", "Send registration", "Back home".
- Mark placeholder copy in a code comment (`// Draft copy: replace with …`) so it gets
  replaced, as the existing pages do.

## 10. Accessibility checklist

- One `<h1>` per page (PageLayout supplies it); keep heading levels in order.
- Split/animated text uses `SplitWords`, which keeps an `sr-only` copy and hides the pieces.
- Decorative layers (clouds, glows, ticks, duplicated marquee rows) are `aria-hidden="true"`
  and `pointer-events-none`.
- Every animation sits behind `prefers-reduced-motion: no-preference` (see motion reference).
- Images that repeat a nearby title get `alt=""`; logos get their name.
- Keep colour contrast: secondary text no lighter than `/55` on paper for anything a visitor
  needs to read.

## 11. Before you finish

Run through this on any visual change:
1. Only `type-*` sizes, ink/paper tints and existing tokens — no new hex values, greys or fonts.
2. Square corners; at most one `btn-dark` in view; arrows match their meaning.
3. Gutters `px-4 sm:px-10 lg:px-16`; spacing on the rhythm above; `svh` not `vh`.
4. Internal links are `TransitionLink`; focus rings visible.
5. Animations scoped with `useGSAP`, gated on reduced motion, and checked on a phone width
   (375px) as well as desktop.
6. Look at it in the browser (`npm run dev`, preview config "dev" in `.claude/launch.json`) at
   375, 768 and 1440 wide.

## Known drift (fix when you're nearby, don't spread)

- Ember `#f68a2c` is hard-coded in several components; prefer adding a `--color-ember` token in
  `@theme` and using `text-ember` / `bg-ember` when touching them.
- `index.html` sets `theme-color` to `#5c1a1b`, which isn't in the palette; ink (`#0e0c11`)
  fits the site.
- A comment in `TeamSection` mentions an "orange serif" — the site has no serif.
