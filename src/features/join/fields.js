import { departments } from '../team/data/departments.js'

// The application form's choices; the rules live in schema.js. The
// Google Sheets script (integrations/google-sheets/Code.gs) repeats these
// choices, so change both together.
export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year']

export const MEMBERSHIP = 'N/A (Member only)'
export const OPEN_TEAMS = departments.filter(team => team.application && team.recruiting)
export const DEPARTMENTS = [MEMBERSHIP, ...OPEN_TEAMS.map(team => team.application)]

const FACEBOOK_HOST = /(^|\.)(facebook\.com|fb\.com|fb\.me)$/i

// Accepts links with or without https:// and returns the full link, or null
// when it isn't a link to someone's Facebook page.
export function facebookUrl(value) {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    return !url.username && !url.password && !url.port && FACEBOOK_HOST.test(url.hostname) && url.pathname.length > 1 ? url.href : null
  } catch {
    return null
  }
}
