# AWS Learning Club – Genesis

Official website of the AWS Learning Club – Genesis, Tarlac State University.

Live site [aws-genesis.dev](https://aws-genesis.dev) on Vercel.

## Tech stack

- [React](https://react.dev) + JavaScript
- [Vite](https://vite.dev) — dev server and build
- [React Router](https://reactrouter.com) — page routing
- [Tailwind CSS v4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com) — components in `src/components/ui`
- [Oxlint](https://oxc.rs) — linting

## Getting started

Requires **Node.js 22.22 or newer** and **Git**.

```bash
git clone https://github.com/awslc-genesis/aws-genesis.git
cd aws-genesis
npm install
npm run dev
```

Open http://localhost:5173.

| Command           | What it does                     |
| ----------------- | -------------------------------- |
| `npm run dev`     | Start the dev server             |
| `npm run build`   | Build for production into `dist` |
| `npm run preview` | Preview the production build     |
| `npm run lint`    | Lint the code                    |
| `npm test`        | Run offline form and SEO checks  |

## Search visibility

Use `npm run build` for deployment. After Vite builds the browser app, the same React pages generate static HTML, `404.html`, `robots.txt` and `sitemap.xml` in `dist`. Vercel serves those files with clean URLs. Keep the generated files out of Git.

- Set `VITE_SITE_URL=https://aws-genesis.dev` and `VITE_ALLOW_INDEXING=true` in Production only. Rebuild after changing either setting. Previews and local builds default to `noindex`.
- Public pages come from `MENU_LINKS`, the department directory and the event list. Add a unique title and description to each page’s `Seo` component. Use the public URL without a trailing slash except for the homepage.
- Confirm the date, local time and street address before publishing event details. Undated sessions still have public pages, but omit scheduled event markup.
- Inspect [the sitemap](https://aws-genesis.dev/sitemap.xml) after a release. It excludes API endpoints, form responses and the 404 page.

## Project structure

```
public/                     static files served as-is (favicon, icons)
src/
  assets/images/            club logo, event artwork and officer portraits
  components/
    animations/             React Bits effects (DitherClouds, TiltedCard, ...)
    common/                 small shared pieces (AwsLogo, SplitWords, TransitionLink)
    layout/                 site chrome (Navbar, Footer, PageLayout, PageTransition)
    ui/                     shadcn/ui components
  features/                 sections grouped by topic, each with components/ and an index.js
    contact/  events/  join/  team/
  pages/                    one folder per page (Home/Home.jsx, Home/index.js)
  app/router.jsx            browser router, shared layout and error boundary
  routes/routeImports.js    page paths and lazy imports
  hooks/                    shared hooks (useReveal)
  utils/                    helpers (cn, motion, pageReveal)
  config/                   site data (navigation links)
  styles/index.css          Tailwind, theme colours and global styles
  App.jsx                   route outlet and page transitions
  main.jsx                  app entry
```

Each component lives in its own folder with its CSS beside it and an `index.js`
that re-exports it, so imports stay short: `import Navbar from '@/components/layout/Navbar'`.

- Import from `src` with the `@/` alias: `import PageLayout from '@/components/layout/PageLayout'`
- The Join form saves to Google Sheets; set it up with [integrations/google-sheets](integrations/google-sheets/README.md)
- To add a page, register its path and lazy import in [routeImports.js](src/routes/routeImports.js). Add a menu link in `src/config/navigation.js` if needed.
- Add a shadcn component: `npx shadcn@latest add card` (it lands in `src/components/ui`)
- Add a React Bits component: `npx shadcn@latest add @react-bits/<Name>-JS-CSS` lands it in `src/components`; move it into `src/components/animations/<Name>/` with an `index.js`

## Updating club content

- Edit public profiles in `src/features/team/data/people.js` and team membership in
  `departments.js` beside it. Missing portraits fall back to initials. Keep
  personal emails, phone numbers and emergency contacts out of these files.
- [Meet the Leads](src/features/team/components/TeamSection.jsx) pairs large portraits
  with quotes on the homepage. The smaller white frames belong to the
  [Core Team cards](src/features/team/components/DepartmentCard.jsx) on `/team`.
  Size portraits in those layouts so a change to one leaves the other intact.
- Department links use `/team/:department`. Open teams link to
  `/join?department=slug`. Follow the [recruitment instructions](integrations/google-sheets/README.md#opening-and-closing-recruitment)
  to update both the site and the Apps Script that accepts applications.
- The [partnership invitation](src/pages/Home/components/Partnerships.jsx) and
  footer lead to `/contact?topic=partnership`. Requests go to the club inbox
  through the existing Contact service. Officers review each proposal before
  any organization is listed publicly.
- Edit `src/features/events/data/events.js` for event listings. Add any new
  internal registration slug to `ALLOWED_EVENTS` in `Registrations.gs`.

## How to check form delivery

| Form | Where it goes | What to check |
| --- | --- | --- |
| [Join](src/features/join/submitApplication.js) | [Membership script](integrations/google-sheets/Code.gs) → `Applications` | Match the eight headers and the department's recruitment setting. |
| [Event registration](src/features/events/registration.js) | [Events script](integrations/google-sheets/Registrations.gs) → a tab named for the event slug | Check the site's registration flag and the script's allowlist. An empty allowlist closes all events. |
| [Contact](src/features/contact/sendMessage.js) | [Server function](api/contact.js) → [club Gmail script](integrations/google-mail/Contact.gs) | Match the web app URL and server signing key to the club's deployment. Only the fixed club inbox receives messages. |

Run `npm test` for offline checks. A configured dev server can write real rows
and send real email. For a live check, use labeled dummy data and confirm
the row or delivery in the destination. Exclude test rows from counts.

Vercel deploys the website and Contact function. Publish each Apps Script
separately at its existing URL. Follow the [binding and testing guide](integrations/google-sheets/README.md#binding-and-testing-the-two-scripts)
when changing either script.

Before deploying Contact, follow the [Gmail setup guide](integrations/google-mail/README.md).
Keep credentials, response links, request bodies and private troubleshooting
notes out of Git. Google Forms can share the existing membership workbook
using the [optional importer](integrations/google-sheets/MembershipForm.gs).

For events that use Luma, set `registration: true` with a clean `registerUrl`.
Keep those events out of the internal registration allowlist. Use `poster: true`
for artwork that should appear in full on the featured banner and event page.

## Collaborating with Git

### Branches

- `main` — always deployable. Vercel deploys it to production. **Never push to it directly.**
- Feature branches — one per task, named like `feat/navbar`, `fix/footer-links`, `docs/readme`.

### Daily workflow

```bash
git checkout main
git pull                          # get the latest main
git checkout -b feat/navbar       # new branch for your task

# ...make changes...

git add .
git commit -m "feat: add navbar"
git push -u origin feat/navbar    # first push of the branch
```

Then open a **Pull Request** on GitHub into `main`, ask a teammate to review, and merge once approved. Vercel posts a preview link on every PR so everyone can check the change before it goes live.

After merging, clean up locally:

```bash
git checkout main
git pull
git branch -d feat/navbar
```

### Keeping your branch up to date

If `main` moved while you were working:

```bash
git checkout main
git pull
git checkout feat/navbar
git merge main
```

Fix any conflicts, then `git add .`, `git commit`, `git push`.

### Commit messages

Start with a type: `feat:` new feature · `fix:` bug fix · `style:` visual/CSS only · `refactor:` code cleanup · `docs:` documentation · `chore:` config, dependencies.

### Rules of thumb

- Pull `main` before starting anything.
- Keep PRs small and focused on one thing.
- Run `npm run build` and `npm run lint` before opening a PR.
- Don't commit `node_modules`, `dist`, or `.env` files (already in `.gitignore`).
- Tell the team which part you're working on to avoid editing the same file at the same time.
