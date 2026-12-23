// Vercel function: emails a Contact page message to the club's inbox through
// Resend (https://resend.com). Setup is in .env.example. The visitor's address
// is set as Reply-To, so answering the email answers them.
import * as z from 'zod'

import { MAILBOX } from '../src/features/contact/fields.js'
import { contactSchema } from '../src/features/contact/schema.js'
import { CLUB_EMAIL } from '../src/config/contact.js'
import { clientIp, hit } from './_rateLimit.js'

const RESEND_URL = 'https://api.resend.com/emails'
const MAX_BYTES = 16 * 1024
const SINGLE_LINE = /^[^\p{Cc}\p{Zl}\p{Zp}]*$/u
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

// Several Resend failures share HTTP 403. Only log fixed labels because the
// original error can include the account owner's email or sender details.
async function refusalReason(response) {
  const error = await response.json().catch(() => null)
  const message = typeof error?.message === 'string' ? error.message : ''
  if (message.startsWith('You can only send testing emails to your own email address')) return 'test_recipient_mismatch'
  if (message.includes('domain is not verified')) return 'unverified_sender_domain'
  if (['invalid_api_key', 'missing_api_key', 'restricted_api_key', 'suspended_api_key', 'invalid_permission'].includes(error?.name)) {
    return error.name
  }
  return 'unknown'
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

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env
  const from = CONTACT_FROM_EMAIL || 'Genesis Contact <onboarding@resend.dev>'
  const inbox = CONTACT_TO_EMAIL || CLUB_EMAIL
  const to = inbox.split(',').map(address => address.trim())
  if (!RESEND_API_KEY || !SINGLE_LINE.test(from) || !SINGLE_LINE.test(inbox) || !to.every(address => MAILBOX.test(address))) {
    console.error('Contact email configuration is missing or invalid.')
    return json({ ok: false, error: 'not_configured' }, 500)
  }

  const emailWait = hit(`email:${values.email.toLowerCase()}`, RATE.email.limit, RATE.email.windowMs)
  if (emailWait) return tooMany(emailWait)
  const allWait = hit('all', RATE.all.limit, RATE.all.windowMs)
  if (allWait) return tooMany(allWait)

  const text = [
    values.message,
    '',
    '—',
    `From: ${values.name} <${values.email}>`,
  ].join('\n')

  try {
    const response = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, reply_to: values.email, subject: `[Contact] ${values.subject}`, text }),
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    })
    if (response.ok) return json({ ok: true })
    // Provider responses and network errors may include private information.
    console.error('Resend refused the message:', response.status, await refusalReason(response))
  } catch {
    console.error('Contact email delivery failed or timed out.')
  }
  return json({ ok: false, error: 'send_failed' }, 502)
}
