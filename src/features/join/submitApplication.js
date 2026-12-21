// The Google Apps Script web app that adds each application to the sheet. See
// integrations/google-sheets/README.md for how to get this address.
const ENDPOINT = import.meta.env.VITE_JOIN_SHEET_URL
const TIMEOUT_MS = 30_000

// Sends one application to the sheet. Throws when it was not saved.
export async function submitApplication(application) {
  if (application.website) return
  if (!ENDPOINT) throw new Error('VITE_JOIN_SHEET_URL is not set')

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    // Plain text on purpose: Apps Script can't answer the extra permission
    // request browsers send ahead of application/json.
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(application),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const result = await response.json().catch(() => null)
  if (response.status === 429 || result?.error === 'rate_limited') throw new Error('rate_limited')
  if (result?.error === 'closed') throw new Error('closed')
  if (!response.ok || result?.ok !== true) throw new Error('The application was not saved')
}
