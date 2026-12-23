// Receives applications from the website's Join page and adds each one as a
// row in this spreadsheet. Setup steps are in README.md beside this file.

const SHEET_NAME = 'Applications'
const HEADERS = ['Submitted', 'Name', 'College', 'Year', 'Email', 'Facebook', 'Department', 'Reason to join']

// Keep these choices in sync with src/features/join/fields.js and
// src/features/team/data/departments.js on the website.
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year']
const DEPARTMENTS = ['N/A (Member only)', 'Finance', 'Operations', 'Creatives', 'Tech Team', 'Relations']
// Mirror any closed choices on the website here to cover older copies too.
const CLOSED_DEPARTMENTS = ['Finance', 'Operations', 'Creatives', 'Tech Team', 'Relations']
const MAX_BYTES = 16 * 1024
// Facebook allows more than the form does, since the website tidies the link.
const MAX_LENGTH = { name: 100, college: 120, email: 150, facebook: 2000, reason: 2000 }

// Apps Script can't see who is sending, so applications are limited per email
// address and in total. Each is { limit, seconds }; CacheService keeps
// entries for 6 hours at most, so no window can be longer than that.
const RATE = {
  email: { limit: 3, seconds: 6 * 60 * 60 },
  all: { limit: 30, seconds: 10 * 60 },
}

// Run manually from this spreadsheet's script editor. A web request has no
// active sheet, so keep the destination in Script Properties, never the POST.
function setupAndTest() {
  const id = SpreadsheetApp.getActiveSpreadsheet().getId()
  const settings = PropertiesService.getScriptProperties()
  const previous = settings.getProperty('SPREADSHEET_ID')
  if (previous && previous !== id) throw new Error('Check the configured membership spreadsheet.')
  settings.setProperty('SPREADSHEET_ID', id)

  const contents = JSON.stringify({
    id: 'join-setup-' + Date.now(),
    name: 'GENESIS SETUP TEST',
    college: 'Test only',
    year: '1st Year',
    email: 'genesis-join@example.invalid',
    facebook: 'https://facebook.com/example',
    department: 'N/A (Member only)',
    reason: 'Dummy submission for integration testing. Exclude from applications.',
  })
  const result = JSON.parse(doPost({ postData: { contents } }).getContent())
  if (!result.ok) throw new Error(result.error)
  console.log('GENESIS SETUP TEST saved to Applications.')
}

function doPost(event) {
  const body = event && event.postData && event.postData.contents
  if (typeof body !== 'string' || event.contentLength > MAX_BYTES || body.length > MAX_BYTES) {
    return reply({ ok: false, error: 'Invalid request' })
  }
  let data
  try {
    data = JSON.parse(body)
  } catch (error) {
    return reply({ ok: false, error: 'Invalid request' })
  }

  // Spam bots fill in this hidden field; pretend it worked and save nothing.
  if (data && data.website) return reply({ ok: true })
  if (!isValid(data)) return reply({ ok: false, error: 'Invalid application' })
  if (CLOSED_DEPARTMENTS.includes(data.department)) return reply({ ok: false, error: 'closed' })

  const lock = LockService.getScriptLock()
  try {
    lock.waitLock(20000)
    // The same application sent again (a retry) is not added twice.
    const cache = CacheService.getScriptCache()
    // Keep email addresses out of cache keys and scope retries to one applicant.
    const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, data.email.toLowerCase())
    const emailKey = 'email-' + Utilities.base64EncodeWebSafe(digest)
    const key = 'application-' + emailKey + '-' + data.id
    if (data.id && cache.get(key)) return reply({ ok: true })

    if (!underLimit(cache, emailKey, RATE.email) || !underLimit(cache, 'all', RATE.all)) {
      return reply({ ok: false, error: 'rate_limited' })
    }

    getSheet().appendRow([
      new Date(),
      asText(data.name),
      asText(data.college),
      asText(data.year),
      asText(data.email),
      asText(data.facebook),
      asText(data.department),
      asText(data.reason),
    ])
    SpreadsheetApp.flush()
    if (data.id) cache.put(key, '1', 21600)
    return reply({ ok: true })
  } catch (error) {
    console.error('Failed to save an application.')
    return reply({ ok: false, error: 'Could not save the application' })
  } finally {
    lock.releaseLock()
  }
}

// Counts one more application under `name` in the current time window and
// says whether it is still within the limit. Runs inside the script lock, so
// counts can't race. Windows are fixed blocks of `seconds`.
function underLimit(cache, name, rate) {
  const key = 'rate-' + name + '-' + Math.floor(Date.now() / 1000 / rate.seconds)
  const count = Number(cache.get(key) || 0)
  if (count >= rate.limit) return false
  cache.put(key, String(count + 1), rate.seconds)
  return true
}

function isValid(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false
  if (data.id !== undefined && (typeof data.id !== 'string' || !/^[a-zA-Z0-9_-]{1,60}$/.test(data.id))) return false
  const textsOk = Object.keys(MAX_LENGTH).every(function (field) {
    const value = data[field]
    if (typeof value !== 'string' || !value.trim() || value.length > MAX_LENGTH[field]) return false
    return !/\p{Cc}/u.test(field === 'reason' ? value.replace(/[\r\n\t]/g, '') : value)
  })
  return (
    textsOk &&
    YEARS.includes(data.year) &&
    DEPARTMENTS.includes(data.department) &&
    /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(data.email) &&
    /^https?:\/\/([\w-]+\.)*(facebook\.com|fb\.com|fb\.me)\/\S+$/i.test(data.facebook)
  )
}

// The leading apostrophe (hidden in the sheet) keeps answers as plain text, so
// one starting with "=" can't run as a formula.
function asText(value) {
  return "'" + value.trim()
}

function getSheet() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID')
  if (!id) throw new Error('Run setupAndTest in the membership script editor first.')
  const spreadsheet = SpreadsheetApp.openById(id)
  const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME)
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS)
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold')
    sheet.setFrozenRows(1)
  } else {
    const titles = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0]
    if (HEADERS.some((name, index) => titles[index] !== name)) throw new Error('Unexpected application columns')
  }
  return sheet
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON)
}
