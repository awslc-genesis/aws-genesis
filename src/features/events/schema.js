import * as z from 'zod'

import { MAX_LENGTH, memberCount, memberFields, visibleFields } from './registration.js'

// Registration forms are built from data/forms.js, and which questions show
// depends on earlier answers, so these schemas are made from the form and the
// current values. Member answers use flat keys ("members.0.email") that match
// the inputs' names; check them against flatValues(values).

// Kept as loose as before; integrations/google-sheets/Registrations.gs is stricter.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+\d][\d\s-]{6,19}$/

const FORMATS = {
  email: () => z.email({ pattern: EMAIL, error: 'Enter a valid email address.' }),
  tel: () => z.string().regex(PHONE, { error: 'Enter a valid mobile number.' }),
}

function answerSchema(field) {
  const required = field.required !== false
  if (field.type === 'check') {
    return required ? z.literal(true, { error: 'Tick this box to continue.' }) : z.boolean().optional()
  }

  const empty = field.type === 'choice' || field.type === 'cards' ? 'Choose one.' : 'Fill this in.'
  const max = MAX_LENGTH[field.type] ?? MAX_LENGTH.default
  const text = z.string({ error: empty }).trim().max(max, { error: `Use ${max} characters or fewer.` })
  const format = FORMATS[field.type]
  if (required) return format ? text.min(1, { error: empty }).pipe(format()) : text.min(1, { error: empty })
  // Optional answers may be left blank, but must be valid when filled in.
  return (format ? text.pipe(z.union([z.literal(''), format()])) : text).optional()
}

// One step's questions, as shown for these values.
export function stepSchema(step, form, values) {
  const shape = {}
  for (const field of visibleFields(step, values)) {
    if (field.type === 'note') continue
    if (field.type !== 'members') {
      shape[field.name] = answerSchema(field)
      continue
    }
    const count = memberCount(field, form, values)
    for (let i = 0; i < count; i++) {
      for (const sub of memberFields(field, i)) shape[`${field.name}.${i}.${sub.name}`] = answerSchema(sub)
    }
  }
  return z.object(shape)
}

// Every step together, checked once more before the registration is sent.
export function registrationSchema(form, values) {
  return z.object(Object.assign({}, ...form.map(step => stepSchema(step, form, values).shape)))
}

// { members: [{ email }] } → { 'members.0.email': … }, to match the schemas' keys.
export function flatValues(values) {
  const flat = {}
  for (const [key, value] of Object.entries(values)) {
    if (!Array.isArray(value)) {
      flat[key] = value
      continue
    }
    value.forEach((member, i) => {
      for (const [sub, answer] of Object.entries(member ?? {})) flat[`${key}.${i}.${sub}`] = answer
    })
  }
  return flat
}

/** @typedef {z.infer<ReturnType<typeof registrationSchema>>} Registration */
