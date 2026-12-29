import * as z from 'zod'

import { LIMITS, MAILBOX, PARTNERSHIP_PREFIX } from './fields.js'

// The browser and api/contact.js both check messages with this schema, so keep
// it free of browser-only code.

const SINGLE_LINE = /^[^\p{Cc}\p{Zl}\p{Zp}]*$/u
// A message may keep its tabs and line breaks, but no other control characters.
const MESSAGE_TEXT = /^(?:[\t\n\r]|[^\p{Cc}])*$/u

const tooLong = max => ({ error: `Use ${max} characters or fewer.` })

const line = (max, error) =>
  z.string({ error }).trim().min(1, { error }).max(max, tooLong(max)).regex(SINGLE_LINE, { error })

export const contactSchema = z.object({
  name: line(LIMITS.name, 'Enter your name.'),
  email: z
    .string({ error: 'Enter a valid email.' })
    .trim()
    .max(LIMITS.email, tooLong(LIMITS.email))
    .pipe(z.email({ pattern: MAILBOX, error: 'Enter a valid email.' })),
  subject: line(LIMITS.subject, 'Add a subject.'),
  message: z
    .string({ error: 'Write your message.' })
    .trim()
    .min(1, { error: 'Write your message.' })
    .max(LIMITS.message, tooLong(LIMITS.message))
    .regex(MESSAGE_TEXT, { error: 'Write your message.' }),
})

/** @typedef {z.infer<typeof contactSchema>} ContactMessage */

// Use the same signed contact endpoint and keep the organization visible in
// the club inbox. The API validates the resulting message again before sending.
export const partnershipSchema = z.object({
  name: contactSchema.shape.name,
  email: contactSchema.shape.email,
  organization: line(LIMITS.organization, 'Enter your organization’s name.'),
  message: contactSchema.shape.message,
}).transform(({ organization, ...fields }) => ({ ...fields, subject: PARTNERSHIP_PREFIX + organization }))
