// Shown while the first page's code downloads. The paper background matches
// every page, and the text only fades in on a slow load, so fast loads don't flash.
export default function RouteFallback() {
  return (
    <div role="status" className="grid min-h-svh place-items-center bg-paper text-ink/60">
      <span className="animate-in fade-in fill-mode-both delay-600 duration-300">Loading…</span>
    </div>
  )
}
