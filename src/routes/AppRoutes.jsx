import { createBrowserRouter } from 'react-router-dom'

import App from '@/App'
import NotFound from '@/pages/NotFound'
import RouteError from './RouteError'

// Keep the curtain mounted while only the destination page is loaded.
const page = load => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    ErrorBoundary: RouteError,
    hydrateFallbackElement: <div role="status" className="grid min-h-svh place-items-center bg-paper">Loading…</div>,
    children: [
      { index: true, lazy: page(() => import('@/pages/Home')) },
      { path: 'about', lazy: page(() => import('@/pages/About')) },
      { path: 'team', lazy: page(() => import('@/pages/Team')) },
      { path: 'team/:department', lazy: page(() => import('@/pages/Team/Department')) },
      { path: 'events', lazy: page(() => import('@/pages/Events')) },
      { path: 'events/:slug', lazy: page(() => import('@/pages/EventDetail')) },
      { path: 'resources', lazy: page(() => import('@/pages/Resources')) },
      { path: 'contact', lazy: page(() => import('@/pages/Contact')) },
      { path: 'join', lazy: page(() => import('@/pages/Join')) },
      { path: '*', Component: NotFound },
    ],
  },
])
