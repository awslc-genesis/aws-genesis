# Genesis component patterns

Copy-ready markup for the patterns the site already uses. Each one names the file it comes
from — open that file when you need the full behaviour. Adapt content, not styling.

## Contents
1. Where things live
2. Page openers
3. Section title row
4. Numbered points
5. Statement paragraph
6. Stats
7. Resource / link grid
8. Event pieces (badge, row, ticket stub, featured banner)
9. Arrow text link
10. Person row
11. Forms
12. Dropdown / filter
13. Empty, loading and success states

---

## 1. Where things live

| Need | Use |
|---|---|
| Page frame (navbar, paper panel, footer) | `components/layout/PageLayout` |
| Internal link with curtain transition | `components/common/TransitionLink` |
| Words that rise in, accessible | `components/common/SplitWords` |
| Form fields | `components/common/FormFields` |
| AWS logo | `components/common/AwsLogo` (colour via `text-[#232f3e]`) |
| Reveal on scroll | `hooks/useReveal` + `data-reveal` |
| Pinned vs free, viewport height | `utils/motion` |
| Class merging | `utils/cn` (`clsx` + `tailwind-merge`) |
| Effects (React Bits) | `components/animations/*` — DitherClouds, TiltedCard, TechText, CircularText |
| Topic sections | `features/<topic>/components`, exported from `features/<topic>/index.js` |

New components follow the folder pattern: `Name/Name.jsx` + `Name/index.js` re-export, CSS
beside it if any. Import with the `@/` alias. Site-wide data (nav links) lives in `config/`.

## 2. Page openers

**Inner page with a big headline** (Events, Contact):

```jsx
<header className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
  <div>
    <p className="type-label text-ink/55">Hackathons · Webinars · Seminars · Workshops</p>
    <h2 className="type-display mt-4 max-w-[14ch]">
      <SplitWords text="Where members" />{' '}
      <SplitWords
        text="build together"
        wordClassName="text-genesis-gradient type-accent pb-[0.15em]"
        maskClassName="-mb-[0.15em]"
      />
    </h2>
  </div>
  <p className="type-lede max-w-[40ch] text-ink/70 lg:pb-3">One or two sentences of context.</p>
</header>
```

Inside `PageLayout` the visible headline is an `<h2>` (PageLayout owns the `<h1>`). On a
hand-built page (Home, Contact) it is the `<h1>`. Add a `btn-dark` (and optional `btn-quiet`)
below at `mt-7` when the page has one main action.

**Form page** (Join): sticky heading left, form right.

```jsx
<div className="grid grid-cols-[minmax(0,1fr)] gap-14 px-4 pt-16 pb-24 sm:px-10 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] lg:gap-20 lg:px-16 lg:pb-36">
  <div className="lg:sticky lg:top-24 lg:self-start">
    <h2 className="type-h2 pb-[0.1em]">
      Become a <span className="text-genesis-gradient type-accent">Member</span>
    </h2>
    <p className="type-lede mt-6 max-w-[36ch] text-ink/70">Short instruction.</p>
  </div>
  <JoinForm />
</div>
```

## 3. Section title row

Title left, a short line (and optional quiet button) right, bottoms aligned. Used by Partners,
Events, Team, Resources.

```jsx
<div className="flex items-end justify-between gap-6 px-4 sm:px-10 lg:px-16">
  <h2 id="partners-title" className="type-h2">
    Our <span className="text-genesis-gradient type-accent">Partners</span>
  </h2>
  <p className="type-body hidden max-w-[32ch] pb-2 text-ink/75 sm:block">
    The companies and communities helping Genesis bring the cloud to campus.
  </p>
</div>
```

Variants: replace the right side with a count `type-label pb-2 text-ink/55` ("No.01"), or stack
the copy above an `btn btn-quiet -mr-3 h-10` link ("All events"). Sub-sections inside a page use
`type-h3 font-semibold` with a zero-padded count on the right (`items-baseline`).

## 4. Numbered points

From `pages/About/About.jsx` (and Home's features).

```jsx
<ul className="mt-28 sm:mt-40">
  {POINTS.map((point, i) => (
    <li key={point.title} data-reveal
        className="grid gap-6 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_min(42rem,45vw)] lg:gap-20">
      <p className="type-label text-ink/55">No.{i + 1}</p>
      <div>
        <h2 className="type-h2">{point.title}</h2>
        <p className="type-body mt-6 max-w-[40ch] text-ink/60">{point.body}</p>
      </div>
    </li>
  ))}
</ul>
```

No dividers, no icons, no cards — the number, the big title and the space do the work.

## 5. Statement paragraph

A single sentence set large. On Home it brightens word by word on scroll (see motion.md).

```jsx
<p data-statement className="type-statement">
  <SplitWords text={STATEMENT} />
</p>
```

Paired label + h3 statements (Mission / Vision):

```jsx
<div className="mt-28 grid gap-12 sm:mt-40 md:grid-cols-2">
  <div data-reveal>
    <p className="type-label text-ink/55">Mission</p>
    <p className="type-h3 mt-6 max-w-[28ch]">Make cloud skills reachable for every student…</p>
  </div>
  …
</div>
```

## 6. Stats

```jsx
<dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-14 lg:grid-cols-4">
  {STATS.map(stat => (
    <div key={stat.label} data-reveal>
      <dt className="type-label text-ink/55">{stat.label}</dt>
      <dd className="type-h1 mt-3 tabular-nums">{stat.value}</dd>
    </div>
  ))}
</dl>
```

## 7. Resource / link grid

Hairline grid with crop-mark corners; the whole cell is the link. From `pages/Resources`.

```jsx
<ul className="mt-10 grid border-t border-l border-ink/10 sm:grid-cols-2 lg:grid-cols-3">
  {items.map(item => (
    <li key={item.name} data-reveal className="border-r border-b border-ink/10">
      <a href={item.href} target="_blank" rel="noreferrer"
         className="group relative flex h-full min-h-64 flex-col justify-between gap-10 p-8 transition-colors duration-500 hover:bg-white/70 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink sm:p-10">
        <CornerTicks />
        <div>
          <h3 className="type-h3">{item.name}</h3>
          <p className="type-body mt-4 max-w-[36ch] text-ink/60">{item.body}</p>
        </div>
        <span className="type-label inline-flex items-center gap-2 text-ink/55 transition-colors group-hover:text-ink">
          Open
          <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.5} aria-hidden="true" />
        </span>
      </a>
    </li>
  ))}
</ul>
```

`CornerTicks` is four `absolute size-[3px] bg-ink/40` spans at `top-2 left-2` etc. If you need
it in a second place, move it into `components/common`.

## 8. Event pieces

All in `features/events/components`; data in `features/events/data/events.js`, helpers in
`eventUtils.js` (`statusOf`, `registrationState`, `formatDates`, `photoOf`, `latestEvents`).

- **EventBadge** — square `type-fine font-medium` tag. Live states ("Registration open",
  "Happening now") are `bg-ink text-paper` with an ember dot; others are
  `bg-ink/[0.06] text-ink/60`.
- **EventListRow** — grid row: big gradient day + month label, title (`type-h3`, ember on
  hover) and summary, badge and "type · place", an `ArrowUpRight` that rotates 45° on hover.
  Put rows in `divide-y divide-ink/10 border-y border-ink/10`.
- **TicketStub** — white strip with a dashed tear line and paper-coloured notches; `side`
  moves it to the right end on `lg`. Must sit on paper (the notches are paper-coloured) and
  inside a `group` link.
- **FeaturedEventBanner** — full-width grayscale photo; on `lg` the copy sits over a dark
  radial wash from the bottom; CTA is a paper block that turns ember on hover.
- **Home strip** — `EventsSection`: pinned sideways scroll on desktop, snapping on touch.

Past events: dates go `text-ink/35` instead of the gradient; photos stay grayscale on hover.

## 9. Arrow text link

```jsx
<a href="https://aws.amazon.com" target="_blank" rel="noreferrer"
   className="type-body group inline-flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
  <span className="transition-colors group-hover:text-ink/70">Visit Amazon Web Services</span>
  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.5} aria-hidden="true" />
</a>
```

Use `TransitionLink` with the same classes for internal pages.

## 10. Person row

From `features/team/components/TeamSection.jsx`: square portrait (`size-44 sm:size-52`,
`bg-ink`, `object-cover`), `type-h3` name, `type-body text-ink/60` role and programme, and the
quote set as `type-h3` in a `blockquote` on the right
(`lg:grid-cols-[minmax(0,3fr)_minmax(0,4fr)]`, list indented `lg:ml-[25%]`). Missing photos
show gradient initials over an ember glow — don't use grey avatar placeholders.

## 11. Forms

```jsx
import { Field, Choices } from '@/components/common/FormFields'

<form noValidate onSubmit={onSubmit} className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
  <Field form="join" name="name" label="Full name" autoComplete="name" error={errors.name} />
  <Field form="join" name="email" type="email" label="Email" error={errors.email} />
  <Field form="join" as="textarea" rows={4} name="why" label="Why Genesis?" required={false}
         className="sm:col-span-2" />
  <Choices form="join" name="year" label="Year level" options={['1st', '2nd', '3rd', '4th']}
           error={errors.year} className="sm:col-span-2" />

  {/* Honeypot: people never see or reach this. */}
  <div aria-hidden="true" className="absolute size-px overflow-hidden [clip-path:inset(50%)]">
    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
  </div>

  <div className="flex flex-col-reverse gap-3 border-t border-ink/10 pt-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-end">
    <p role="status" className={cn('type-small', status === 'failed' ? 'text-red-700' : 'sr-only')}>…</p>
    <button type="submit" disabled={sending} className="btn btn-dark w-full sm:w-auto">
      {sending ? 'Sending…' : 'Send application'} <ArrowRight aria-hidden="true" />
    </button>
  </div>
</form>
```

- Multi-step forms (RegistrationForm): square step tabs `h-8 border px-3` with a zero-padded
  `type-fine` number; active `bg-ink text-paper`, done `border-ink/20`, locked `text-ink/35`.
  The sheet is `border border-ink/10 bg-white`, header row with "Step n of m". Review step uses
  a `dl` of `type-fine` labels and `type-small` answers, `—` for blanks.
- Card choices: `rounded-sm border p-3 min-h-20`, checked = `border-ink bg-ink text-paper`.
- Checkboxes: hidden native input + `size-5 rounded-[3px] border-ink/30` box with a lucide
  `Check`.
- Notes inside a form: `type-small rounded-sm border border-ink/10 bg-white/60 p-3 text-ink/75`.

## 12. Dropdown / filter

From `pages/Events` (Radix `DropdownMenu` from `radix-ui`): trigger is a square
`h-10 border border-ink/15 px-4 type-small font-medium` button with "Type: " in `/50` and a
chevron that flips when open. Content: `border border-ink/15 bg-paper p-1` with the single
allowed shadow, items `h-10 px-3 type-small`, highlighted `bg-ink/[0.06]`, counts right-aligned
`type-label text-ink/40 tabular-nums`. Animate with tw-animate-css
(`data-[state=open]:animate-in fade-in-0 slide-in-from-top-1`).

## 13. Empty, loading and success states

- Empty list: a `type-lede text-ink/60 max-w-[44ch]` sentence that says what will appear and
  what to do meanwhile — no illustrations.
- Unbuilt page: keep the route and frame, render `<div className="min-h-[60svh]" />` (Team).
- Loading/sending: change the button label to "Sending…" and disable it; announce through
  `role="status"`.
- Success: replace the form with the receipt (ink check circle `size-12 rounded-full bg-ink`,
  `type-h3` confirmation, `type-body text-ink/70` next steps, `type-fine` reference).
- 404: centred gradient "404" in `type-h1`, `type-lede` line, `btn-dark` "Back home".
