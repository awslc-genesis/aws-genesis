import * as z from 'zod'

import { DEPARTMENTS, YEARS, facebookUrl } from './fields.js'

// Kept as loose as before; integrations/google-sheets/Code.gs is stricter.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const tooLong = max => ({ error: `Use ${max} characters or fewer.` })

const text = (max, error) => z.string({ error }).trim().min(1, { error }).max(max, tooLong(max))

export const joinSchema = z.object({
  name: text(100, 'Enter your name.'),
  college: text(120, 'Enter your college.'),
  year: z.enum(YEARS, { error: 'Choose your year.' }),
  email: z
    .string({ error: 'Enter a valid email address.' })
    .trim()
    .max(150, tooLong(150))
    .pipe(z.email({ pattern: EMAIL, error: 'Enter a valid email address.' })),
  facebook: z
    .string({ error: 'Enter a link to your Facebook profile.' })
    .trim()
    .max(250, tooLong(250))
    .refine(value => facebookUrl(value) !== null, { error: 'Enter a link to your Facebook profile.' }),
  department: z.enum(DEPARTMENTS, { error: 'Choose a department.' }),
  reason: text(2000, 'Tell us why you want to join.'),
})

/** @typedef {z.infer<typeof joinSchema>} Application */
