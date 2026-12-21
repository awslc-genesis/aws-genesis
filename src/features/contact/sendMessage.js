const TIMEOUT_MS = 20_000

// Sends one contact message to the club's inbox (api/contact.js). Throws when
// it was not sent.
export async function sendMessage(message) {
  if (message.website) return
  const response = await fetch('/api/contact', {
    method: 'POST',
    mode: 'same-origin',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (response.status === 429) throw new Error('rate_limited')
  const result = await response.json().catch(() => null)
  if (!response.ok || result?.ok !== true) throw new Error('The message was not sent')
}
