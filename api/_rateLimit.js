// A small in-memory rate limiter for the Vercel functions. Files in api/ that
// start with "_" are not routes. Counts live in the function instance's memory,
// so they reset on a cold start and aren't shared between instances: it slows
// down a single sender hammering the form, not a spread-out attack.

import { isIP } from 'node:net'

const buckets = new Map()
const MAX_BUCKETS = 4096

// Allows `limit` hits per `windowMs` for each key. Returns how many seconds to
// wait when the key is over its limit, or 0 when this hit is allowed.
export function hit(key, limit, windowMs) {
  const now = Date.now()
  sweep(now)
  const bucket = buckets.get(key)
  if (!bucket && buckets.size >= MAX_BUCKETS) return 60
  const recent = (bucket?.times ?? []).filter(time => now - time < windowMs)
  if (recent.length >= limit) {
    return Math.ceil((recent[0] + windowMs - now) / 1000)
  }
  recent.push(now)
  buckets.set(key, { times: recent, expires: now + windowMs })
  return 0
}

// Drop keys that have gone quiet, so memory doesn't grow with every visitor.
let lastSweep = 0
function sweep(now) {
  if (now - lastSweep < 60_000) return
  lastSweep = now
  for (const [key, bucket] of buckets) {
    if (now >= bucket.expires) buckets.delete(key)
  }
}

// The visitor's address as Vercel reports it.
export function clientIp(request) {
  const forwarded =
    request.headers.get('x-vercel-forwarded-for') ||
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')
  const address = forwarded?.split(',')[0].trim()
  return address && isIP(address) ? address : 'unknown'
}
