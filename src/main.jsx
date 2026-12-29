import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'

import { router } from '@/app/router'
import '@/styles/index.css'

const root = document.getElementById('root')

function mount() {
  // React manages the document head after the first route loads.
  document.head.querySelectorAll('[data-seo-default]').forEach(tag => tag.remove())
  createRoot(root).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

// Keep the generated page visible while downloading its lazy route. Development
// has no static content, so the router's standard loading screen still applies.
if (root.hasChildNodes() && !router.state.initialized) {
  const unsubscribe = router.subscribe(state => {
    if (!state.initialized) return
    unsubscribe()
    mount()
  })
} else {
  mount()
}
