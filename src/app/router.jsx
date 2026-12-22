import { createBrowserRouter } from 'react-router'

import App from '@/App'
import NotFound from '@/pages/NotFound'
import ErrorPage from '@/pages/ErrorPage'
import RouteFallback from '@/routes/RouteFallback'
import { pageRoutes } from '@/routes/routeImports'

// Keep the curtain mounted while only the destination page is loaded.
const lazyPage = ({ load, ...route }) => ({
  ...route,
  lazy: async () => ({ Component: (await load()).default }),
})

export const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    ErrorBoundary: ErrorPage,
    HydrateFallback: RouteFallback,
    children: [
      ...pageRoutes.map(lazyPage),
      { path: '*', Component: NotFound },
    ],
  },
])
