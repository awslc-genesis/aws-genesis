// What the contact form asks for, and what counts as a valid answer. The
// server (api/contact.js) checks the same rules, so keep this file free of
// browser-only code.

export const LIMITS = { name: 100, email: 150, subject: 150, message: 2000 }

// Use one bare mailbox for Reply-To and each configured recipient.
export const MAILBOX = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i

// Returns an error message per invalid field; empty when everything is fine.
export function validate(values) {
  const errors = {}
  if (!values.name) errors.name = 'Enter your name.'
  if (!MAILBOX.test(values.email)) errors.email = 'Enter a valid email.'
  if (!values.subject) errors.subject = 'Add a subject.'
  if (!values.message) errors.message = 'Write your message.'
  return errors
}
