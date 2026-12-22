import * as z from 'zod'

// The first message for each invalid field, keyed by the input's name.
export function fieldErrors(error) {
  const { fieldErrors: all } = z.flattenError(error)
  return Object.fromEntries(Object.entries(all).map(([name, messages]) => [name, messages[0]]))
}
