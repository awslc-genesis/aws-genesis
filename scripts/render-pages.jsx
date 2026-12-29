/* oxlint-disable react/only-export-components -- Node build entry, never used in Fast Refresh. */
import { renderToStaticMarkup } from 'react-dom/server'
import { Route, Routes, StaticRouter } from 'react-router'

import App from '@/App'
import { EVENTS } from '@/features/events/data/events'
import { departments } from '@/features/team/data/departments'
import { MENU_LINKS } from '@/config/navigation'
import NotFound from '@/pages/NotFound'
import { pageRoutes } from '@/routes/routeImports'

// Resolve the browser's lazy pages once, without starting a browser router.
const routes = await Promise.all(pageRoutes.map(async ({ load, ...route }) => (
  <Route key={route.path ?? '/'} {...route} Component={(await load()).default} />
)))

// Use the public menu as the allowlist. A future internal route should never
// appear in the sitemap just because it exists in the router.
export const paths = [
  ...MENU_LINKS.map(link => link.to),
  ...departments.map(team => `/team/${team.slug}`),
  ...EVENTS.map(event => `/events/${event.slug}`),
]

export function render(path) {
  // React hoists each page's own title, meta and link tags into the head.
  return renderToStaticMarkup(
    <html>
      <head />
      <body>
        <StaticRouter location={path}>
          <Routes>
            <Route path="/" Component={App}>
              {routes}
              <Route path="*" Component={NotFound} />
            </Route>
          </Routes>
        </StaticRouter>
      </body>
    </html>,
  )
}

export { SITE_URL, ALLOW_INDEXING } from '@/config/seo'
