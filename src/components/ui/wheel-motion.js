// The wheel can make many revolutions. Keep targets on the turn closest to
// the visible position, including when crossing the last/first service.
export function closestTurn(index, position, count) {
  return count > 1 ? index + Math.round((position - index) / count) * count : index
}

export function selectedRow(position, count) {
  return count ? ((Math.round(position) % count) + count) % count : 0
}

// Trackpads can report several deltas between paints. Never bank a long spin,
// and drop accumulated travel as soon as the user changes direction.
export function scrollTarget(position, target, step) {
  const pending = target - position
  const carry = pending * step < 0 ? 0 : pending
  return position + Math.min(2, Math.max(-2, carry + step))
}

export function advanceWheel(position, target, elapsed, smoothing) {
  if (smoothing <= 0) return target
  const dt = Math.max(0, Math.min(elapsed, 50))
  const remaining = (target - position) * Math.exp(-dt / smoothing)
  return Math.abs(remaining) < 0.001 ? target : target - remaining
}
