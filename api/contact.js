// Only this server signs requests to the club-owned Apps Script web app.
import { createHmac, randomUUID } from 'node:crypto'
import * as z from 'zod'

import { contactSchema } from '../src/features/contact/schema.js'
import { clientIp, hit } from './_rateLimit.js'

const SCRIPT_URL = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/
const MAX_BYTES = 16 * 1024
const MINUTE = 60_000
// Messages allowed from one visitor's address, from one email address, and in
// total, before the form asks people to wait.
const RATE = {
  ip: { limit: 5, windowMs: 10 * MINUTE },
  email: { limit: 3, windowMs: 60 * MINUTE },
  all: { limit: 60, windowMs: 60 * MINUTE },
}

const json = (body, status = 200, headers) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
const tooMany = wait => json({ ok: false, error: 'rate_limited' }, 429, { 'Retry-After': String(wait) })
const tooLarge = () => json({ ok: false, error: 'too_large' }, 413)

async function deliver(url, secret, values) {
  const payload = JSON.stringify({ ...values, id: randomUUID(), sentAt: Date.now() })
  const signature = createHmac('sha256', secret).update(payload).digest('base64')
  const signal = AbortSignal.timeout(15_000)
  let response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload, signature }),
    redirect: 'manual',
    signal,
  })
  // ContentService redirects to a one-time JSON response. Fetch only that
  // response with GET, never replay the signed message on a redirect.
  if ([302, 303].includes(response.status)) {
    const location = new URL(response.headers.get('location'))
    if (location.origin !== 'https://script.googleusercontent.com') return false
    response = await fetch(location, { redirect: 'error', signal })
  }
  return response.ok && (await response.json())?.ok === true
}

// Bound the stream itself. A chunked request may have no Content-Length.
async function readInput(request) {
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return tooLarge()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let text = ''
  let bytes = 0
  try {
    for await (const chunk of request.body) {
      bytes += chunk.byteLength
      if (bytes > MAX_BYTES) return tooLarge()
      text += decoder.decode(chunk, { stream: true })
    }
    const input = JSON.parse(text + decoder.decode())
    if (input && typeof input === 'object' && !Array.isArray(input)) return input
  } catch {
    // Invalid UTF-8, broken streams and invalid JSON are all client errors.
  }
  return json({ ok: false, error: 'bad_request' }, 400)
}

export async function POST(request) {
  const origin = request.headers.get('origin')
  if ((origin && origin !== new URL(request.url).origin) || request.headers.get('sec-fetch-site') === 'cross-site') {
    return json({ ok: false, error: 'forbidden' }, 403)
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json({ ok: false, error: 'unsupported_media_type' }, 415)
  }

  // Checked before reading the body, so a flood costs as little as possible.
  const ipWait = hit(`ip:${clientIp(request)}`, RATE.ip.limit, RATE.ip.windowMs)
  if (ipWait) return tooMany(ipWait)

  const input = await readInput(request)
  if (input instanceof Response) return input

  // Spam bots fill in the hidden field; pretend it worked and drop it.
  if (input.website) return json({ ok: true })

  const parsed = contactSchema.safeParse(input)
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error)
    return json({ ok: false, error: 'invalid', fields: Object.keys(fieldErrors), errors: fieldErrors }, 400)
  }
  const values = parsed.data

  const { CONTACT_SCRIPT_URL: url, CONTACT_SCRIPT_SECRET: secret } = process.env
  if (!SCRIPT_URL.test(url) || !secret || secret.length < 32) {
    console.error('Contact email configuration is missing or invalid.')
    return json({ ok: false, error: 'not_configured' }, 500)
  }

  const emailWait = hit(`email:${values.email.toLowerCase()}`, RATE.email.limit, RATE.email.windowMs)
  if (emailWait) return tooMany(emailWait)
  const allWait = hit('all', RATE.all.limit, RATE.all.windowMs)
  if (allWait) return tooMany(allWait)

  try {
    if (await deliver(url, secret, values)) return json({ ok: true })
    console.error('Contact script did not confirm delivery.')
  } catch {
    console.error('Contact email delivery failed or timed out.')
  }
  return json({ ok: false, error: 'send_failed' }, 502)
}
