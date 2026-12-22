import { matchPath } from 'react-router'

// Every lazy page and its URL. The router loads pages from here, and links
// preload from here, so both always fetch the same file.
export const pageRoutes = [
  { index: true, load: () => import('@/pages/Home') },
  { path: 'about', load: () => import('@/pages/About') },
  { path: 'team', load: () => import('@/pages/Team') },
  { path: 'team/:department', load: () => import('@/pages/Team/Department') },
  { path: 'events', load: () => import('@/pages/Events') },
  { path: 'events/:slug', load: () => import('@/pages/EventDetail') },
  { path: 'resources', load: () => import('@/pages/Resources') },
  { path: 'contact', load: () => import('@/pages/Contact') },
  { path: 'join', load: () => import('@/pages/Join') },
]

const pathOf = to => (typeof to === 'string' ? to : (to?.pathname ?? '')).split(/[?#]/)[0]

// Starts downloading the page behind a link. The browser caches each import,
// so the router's later load() reuses the same request.
export function preloadRoute(to) {
  const pathname = pathOf(to)
  if (!pathname.startsWith('/')) return
  const route = pageRoutes.find(({ index, path }) => matchPath(index ? '/' : `/${path}`, pathname))
  // A failed preload is retried, and reported, when the page is actually opened.
  route?.load().catch(() => {})
}
