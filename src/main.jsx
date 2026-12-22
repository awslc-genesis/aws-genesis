import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'

import { router } from '@/app/router'
import '@/styles/index.css'

// The static defaults in index.html are for link-preview scrapers; each page's <Seo> replaces them.
document.head.querySelectorAll('[data-seo-default]').forEach(tag => tag.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
