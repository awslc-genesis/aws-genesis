// Messages browsers (and Vite's CSS preloader) give when a page's code file
// can't be fetched, usually because a newer deploy replaced it.
const CHUNK_ERRORS = [
  'Failed to fetch dynamically imported module', // Chrome, Edge
  'error loading dynamically imported module', // Firefox
  'Importing a module script failed', // Safari
  'Unable to preload CSS', // Vite
]

const RELOADED_AT = 'genesis:chunk-reload-at'
const RELOAD_WINDOW_MS = 10_000

export function isChunkLoadError(error) {
  const message = typeof error?.message === 'string' ? error.message : ''
  return CHUNK_ERRORS.some(text => message.includes(text))
}

// At most one reload per window, so a file that is really missing shows the
// error page instead of reloading forever.
export function canReloadForChunk(storage = globalThis.sessionStorage, now = Date.now()) {
  try {
    const last = Number(storage.getItem(RELOADED_AT))
    return !last || now - last >= RELOAD_WINDOW_MS
  } catch {
    // Storage blocked (private mode, disabled cookies): never reload, so it can't loop.
    return false
  }
}

export function markChunkReload(storage = globalThis.sessionStorage, now = Date.now()) {
  storage.setItem(RELOADED_AT, String(now))
}
