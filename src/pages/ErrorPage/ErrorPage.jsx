import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

import Seo from '@/components/common/Seo'
import { pageTitle } from '@/config/seo'
import { canReloadForChunk, isChunkLoadError, markChunkReload } from './chunkError'

const seo = <Seo title={pageTitle('Something went wrong')} noindex />

// Shown in place of the whole app, page transition included, so it links home
// with a full reload rather than TransitionLink, which needs that transition.
export default function ErrorPage() {
  const error = useRouteError()
  // A page file missing after a deploy: reload once to pick up the new files.
  const reloadForChunk = isChunkLoadError(error) && canReloadForChunk()

  useEffect(() => {
    if (!reloadForChunk) return
    markChunkReload()
    window.location.reload()
  }, [reloadForChunk])

  if (reloadForChunk) return <div className="min-h-svh bg-paper">{seo}</div>

  const details = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : (error?.stack ?? error?.message ?? String(error))

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-paper px-4 text-center text-ink">
      {seo}
      <h1 className="type-h2">
        Something went <span className="text-genesis-gradient type-accent">wrong.</span>
      </h1>
      <p className="type-lede text-ink/70">This page couldn’t load. Try again from the home page.</p>
      <Link to="/" reloadDocument className="btn btn-dark mt-2">
        Go home <ArrowRight aria-hidden="true" />
      </Link>
      {import.meta.env.DEV && (
        <pre className="mt-6 max-w-full overflow-auto whitespace-pre-wrap text-left text-sm text-ink/60">{details}</pre>
      )}
    </main>
  )
}
