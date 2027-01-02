// Tells pages when the transition has revealed them, so their intro animations
// play where the visitor can see them instead of while the old page fades out.
// PageTransition calls markCovered() before it swaps the route and
// markRevealed() as the new page starts entering; pages call onPageReveal().

let revealed = false
const listeners = new Set()

export function markCovered() {
  revealed = false
}

export function markRevealed() {
  revealed = true
  for (const listener of [...listeners]) listener()
  listeners.clear()
}

// Runs `callback` once the page is revealed (straight away if it already is).
// Returns a function that cancels it, for effect cleanup.
export function onPageReveal(callback) {
  if (revealed) {
    callback()
    return () => {}
  }
  listeners.add(callback)
  return () => listeners.delete(callback)
}
