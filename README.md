# AWS Learning Club – Genesis

Official website of the AWS Learning Club – Genesis, Tarlac State University.

Planned domain: **aws-genesis.com** (deployed on Vercel).

## Tech stack

- [React](https://react.dev) + JavaScript
- [Vite](https://vite.dev) — dev server and build
- [React Router](https://reactrouter.com) — page routing
- [Tailwind CSS v4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com) — components in `src/components/ui`
- [Oxlint](https://oxc.rs) — linting

## Getting started

Requires **Node.js 20.19.x or 22.12+** and **Git**.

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
| `npm test`        | Run offline form checks          |

## Project structure

```
public/                     static files served as-is (favicon, icons)
src/
  assets/images/            images imported in code (logo, partner logos)
  components/
    animations/             React Bits effects (DitherClouds, TiltedCard, ...)
    common/                 small shared pieces (AwsLogo, SplitWords, TransitionLink)
    layout/                 site chrome (Navbar, Footer, PageLayout, PageTransition)
    ui/                     shadcn/ui components
  features/                 sections grouped by topic, each with components/ and an index.js
    contact/  events/  join/  partners/  team/
  pages/                    one folder per page (Home/Home.jsx, Home/index.js)
  routes/AppRoutes.jsx      every page and its URL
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
- Add a page: create `src/pages/About/About.jsx` and `src/pages/About/index.js`, then register it in the `createBrowserRouter` children in `src/routes/AppRoutes.jsx`. Add its menu link in `src/config/navigation.js` if needed.
- Add a shadcn component: `npx shadcn@latest add card` (it lands in `src/components/ui`)
- Add a React Bits component: `npx shadcn@latest add @react-bits/<Name>-JS-CSS` lands it in `src/components`; move it into `src/components/animations/<Name>/` with an `index.js`

## Updating club content

- Edit public profiles in `src/features/team/data/people.js` and team membership in
  `departments.js` beside it. Missing portraits fall back to initials. Keep
  personal emails, phone numbers and emergency contacts out of these files.
- Department links use `/team/:department`. Open teams link to
  `/join?department=slug`. Follow the [recruitment instructions](integrations/google-sheets/README.md#opening-and-closing-recruitment)
  to update both the site and the Apps Script that accepts applications.
- The partner logo list lives in `src/features/partners/partners.js`. Provide
  dimensions at the original aspect ratio and use `scale` for optical sizing.
  Update the credit comment in `index.html` with each brand and source URL.
- Edit `src/features/events/data/events.js` for event listings. Add any new
  internal registration slug to `ALLOWED_EVENTS` in `Registrations.gs`.
- `src/config/contact.js` supplies the public contact address and the default
  email recipient. Server settings are documented in `.env.example`.
- Run `npm test` for the local form checks. They use simulated services.
  The dev server uses actual configured services when a valid form is sent.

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
