// Limits and address rules for the contact form. The rules themselves live in
// schema.js; the server (api/contact.js) uses both, so keep this file free of
// browser-only code.

export const LIMITS = { name: 100, email: 150, subject: 150, message: 2000 }

// Use one bare mailbox for Reply-To and each configured recipient.
export const MAILBOX = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i
