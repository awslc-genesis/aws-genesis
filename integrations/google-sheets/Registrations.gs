// Receives event registrations from the website (/events/<slug>) and adds each
// one as a row in this spreadsheet, in a tab named after the event's slug.
// Only events that take registrations on the site ever send anything here.
// Setup steps are in README.md beside this file.
//
// The questions come from the website (src/features/events/data/forms.js), so
// this script doesn't need editing when a form changes: a new question simply
// becomes a new column at the end of that event's tab.

const MAX_ROWS = 120 // answers per registration (a 3-person team is ~25)
const MAX_LABEL = 200
const MAX_VALUE = 2000
const MAX_BYTES = 64 * 1024
const MAX_COLUMNS = 160
const MAX_TABS = 100

// Apps Script can't see who is sending, so registrations are limited per email
// address and in total. Each is { limit, seconds }; CacheService keeps entries
// for 6 hours at most, so no window can be longer than that.
const RATE = {
  email: { limit: 5, seconds: 6 * 60 * 60 },
  all: { limit: 60, seconds: 10 * 60 },
}

// Optional: slugs that should no longer accept registrations, even from an
// old copy of the website, e.g. ['genesis-hack-2027'].
const CLOSED = []
// Empty keeps registrations closed. Add a slug only when its internal form
// is enabled in src/features/events/data/events.js and sign-ups are confirmed.
const ALLOWED_EVENTS = []

// Bind this editor's spreadsheet, then test a single dummy registration.
// The test event is never added to the public registration allowlist.
function setupAndTest() {
  const id = SpreadsheetApp.getActiveSpreadsheet().getId()
  const settings = PropertiesService.getScriptProperties()
  const previous = settings.getProperty('SPREADSHEET_ID')
  if (previous && previous !== id) throw new Error('Check the configured event spreadsheet.')
  settings.setProperty('SPREADSHEET_ID', id)

  const email = 'genesis-event@example.invalid'
  const contents = JSON.stringify({
    id: 'event-setup-' + Date.now(),
    event: 'setup-test',
    email,
    rows: [['Full name', 'GENESIS SETUP TEST'], ['Student email', email]],
  })
  const response = handleRegistration_({ postData: { contents } }, ['setup-test'])
  const result = JSON.parse(response.getContent())
  if (!result.ok) throw new Error(result.error)
  console.log('GENESIS SETUP TEST saved to setup-test.')
}

function doPost(event) {
  return handleRegistration_(event, ALLOWED_EVENTS)
}

function handleRegistration_(event, allowedEvents) {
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
  if (!isValid(data)) return reply({ ok: false, error: 'Invalid registration' })
  if (CLOSED.includes(data.event) || !allowedEvents.includes(data.event)) {
    return reply({ ok: false, error: 'closed' })
  }

  const lock = LockService.getScriptLock()
  try {
    lock.waitLock(20000)
    // The same registration sent again (a retry) is not added twice.
    const cache = CacheService.getScriptCache()
    // Keep cache keys short even for a long event slug and email address.
    const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, data.email.toLowerCase())
    const emailKey = 'email-' + data.event + '-' + Utilities.base64EncodeWebSafe(digest)
    const key = 'registration-' + emailKey + '-' + data.id
    if (data.id && cache.get(key)) return reply({ ok: true })

    if (!underLimit(cache, emailKey, RATE.email) || !underLimit(cache, 'all', RATE.all)) {
      return reply({ ok: false, error: 'rate_limited' })
    }

    appendRegistration(data)
    SpreadsheetApp.flush()
    if (data.id) cache.put(key, '1', 21600)
    return reply({ ok: true })
  } catch (error) {
    console.error('Failed to save a registration. Check the event tab, column and sheet limits.')
    return reply({ ok: false, error: 'Could not save the registration' })
  } finally {
    lock.releaseLock()
  }
}

// Puts each answer under the column with its heading, adding columns for
// headings this tab hasn't seen yet.
function appendRegistration(data) {
  const sheet = getSheet(data.event)
  if (sheet.getLastColumn() > MAX_COLUMNS) throw new Error('Column limit reached')
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String)
  if (headers[0] !== 'Submitted') throw new Error('Unexpected sheet format')
  const added = []
  data.rows.forEach(function (pair) {
    const label = pair[0].trim()
    if (headers.indexOf(label) === -1 && added.indexOf(label) === -1) added.push(label)
  })
  if (added.length) {
    const total = headers.length + added.length
    if (total > MAX_COLUMNS) throw new Error('Column limit reached')
    const width = sheet.getMaxColumns()
    if (total > width) sheet.insertColumnsAfter(width, total - width)
    sheet.getRange(1, headers.length + 1, 1, added.length).setNumberFormat('@').setValues([added]).setFontWeight('bold')
  }
  const all = headers.concat(added)
  const row = all.map(function () {
    return ''
  })
  row[0] = new Date()
  data.rows.forEach(function (pair) {
    row[all.indexOf(pair[0].trim())] = asText(pair[1])
  })
  sheet.appendRow(row)
}

// Counts one more registration under `name` in the current time window and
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
  if (!data || typeof data.event !== 'string' || !/^[a-z0-9-]{1,60}$/.test(data.event)) return false
  if (data.id !== undefined && (typeof data.id !== 'string' || !/^[a-zA-Z0-9_-]{1,60}$/.test(data.id))) return false
  if (typeof data.email !== 'string' || data.email.length > 200 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(data.email)) {
    return false
  }
  if (!Array.isArray(data.rows) || data.rows.length === 0 || data.rows.length > MAX_ROWS) return false
  const labels = new Set(['submitted'])
  let hasEmail = false
  const valid = data.rows.every(function (pair) {
    if (!Array.isArray(pair) || pair.length !== 2) return false
    if (typeof pair[0] !== 'string' || pair[0].length > MAX_LABEL || /\p{Cc}/u.test(pair[0])) return false
    // Headings are also untrusted cell contents. Refuse formulas, reserved
    // columns and collisions before any sheet is created or changed.
    const label = pair[0].normalize('NFKC').trim().toLowerCase()
    if (!label || /^[=+@'-]/.test(label) || labels.has(label)) return false
    labels.add(label)
    const value = pair[1]
    if (typeof value !== 'string' || value.length > MAX_VALUE || /\p{Cc}/u.test(value.replace(/[\r\n\t]/g, ''))) return false
    if (value.trim().toLowerCase() === data.email.toLowerCase()) hasEmail = true
    return true
  })
  return valid && hasEmail
}

// The leading apostrophe (hidden in the sheet) keeps answers as plain text, so
// one starting with "=" can't run as a formula.
function asText(value) {
  return "'" + value.trim()
}

function getSheet(slug) {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID')
  if (!id) throw new Error('Run setupAndTest in the event script editor first.')
  const spreadsheet = SpreadsheetApp.openById(id)
  let sheet = spreadsheet.getSheetByName(slug)
  if (!sheet) {
    if (spreadsheet.getSheets().length >= MAX_TABS) throw new Error('Sheet limit reached')
    sheet = spreadsheet.insertSheet(slug)
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Submitted'])
    sheet.getRange(1, 1).setFontWeight('bold')
    sheet.setFrozenRows(1)
  }
  return sheet
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON)
}
