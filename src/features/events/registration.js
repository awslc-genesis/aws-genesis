// Turns a form from data/forms.js into what the page needs: which questions
// are showing and the rows sent to Google Sheets. The rules are in schema.js.

export const MAX_LENGTH = { textarea: 2000, default: 200 }

const isShown = (field, values) => !field.showIf || field.showIf(values)

export const visibleFields = (step, values) => step.fields.filter(field => isShown(field, values))

// How many members a 'members' question asks for, from the size of the option
// picked in its `countFrom` question.
export function memberCount(field, form, values) {
  const source = form.flatMap(step => step.fields).find(f => f.name === field.countFrom)
  const picked = source?.options?.find(option => (option.value ?? option) === values[field.countFrom])
  return picked?.size ?? 1
}

export const memberFields = (field, index) => field.fields.filter(f => !f.leaderOnly || index === 0)

const clip = (field, value) => String(value ?? '').trim().slice(0, MAX_LENGTH[field.type] ?? MAX_LENGTH.default)

// The answers as [heading, answer] pairs, in the order asked. Questions that
// were hidden are left out; members become "Member 1 · Full name" and so on.
export function toRows(form, values) {
  const rows = []
  for (const step of form) {
    for (const field of visibleFields(step, values)) {
      if (field.type === 'note') continue
      if (field.type === 'members') {
        const count = memberCount(field, form, values)
        for (let i = 0; i < count; i++) {
          for (const sub of memberFields(field, i)) {
            rows.push([`Member ${i + 1} · ${sub.label}`, clip(sub, values[field.name]?.[i]?.[sub.name])])
          }
        }
        continue
      }
      const value = values[field.name]
      rows.push([field.label, field.type === 'check' ? (value ? 'Yes' : 'No') : clip(field, value)])
    }
  }
  return rows
}

// Select the contact from the questions actually submitted. A user can
// change an earlier answer and hide a previously filled email field.
function contactEmail(form, values) {
  for (const step of form) {
    for (const field of visibleFields(step, values)) {
      if (field.type === 'email' && values[field.name]) return values[field.name].trim()
      if (field.type === 'members') {
        const sub = field.fields.find(f => f.type === 'email')
        const email = sub && values[field.name]?.[0]?.[sub.name]
        if (email) return email.trim()
      }
    }
  }
  return ''
}

// The Google Apps Script web app that saves registrations. See
// integrations/google-sheets/README.md for how to get this address.
const ENDPOINT = import.meta.env.VITE_EVENTS_SHEET_URL

// Sends one registration to the sheet. Throws when it was not saved.
export async function submitRegistration({ event, form, values, id, website }) {
  if (website) return
  if (!ENDPOINT) throw new Error('VITE_EVENTS_SHEET_URL is not set')
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    // Plain text on purpose: Apps Script can't answer the extra permission
    // request browsers send ahead of application/json.
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      id,
      website,
      event: event.slug,
      eventTitle: event.title,
      email: contactEmail(form, values),
      rows: toRows(form, values),
    }),
    signal: AbortSignal.timeout(30_000),
  })
  const result = await response.json().catch(() => null)
  if (response.status === 429 || result?.error === 'rate_limited') throw new Error('rate_limited')
  if (result?.error === 'closed') throw new Error('closed')
  if (!response.ok || result?.ok !== true) throw new Error('The registration was not saved')
}
