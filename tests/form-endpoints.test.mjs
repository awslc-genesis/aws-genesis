import assert from 'node:assert/strict'
import { createHash, createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { runnerImport } from 'vite'

import { EVENTS } from '../src/features/events/data/events.js'
import { basicForm, hackathonForm } from '../src/features/events/data/forms.js'
import { POST } from '../api/contact.js'
import { CLUB_EMAIL } from '../src/config/contact.js'
import { LIMITS } from '../src/features/contact/fields.js'
import { contactSchema, partnershipSchema } from '../src/features/contact/schema.js'
import { sendMessage } from '../src/features/contact/sendMessage.js'

// Run with node --test tests/form-endpoints.test.mjs. Never call a live service.
beforeEach(t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: true }))
  process.env.CONTACT_SCRIPT_URL = 'https://script.google.com/macros/s/test-only/exec'
  process.env.CONTACT_SCRIPT_SECRET = 'offline-test-only'.repeat(3)
})

const message = { name: 'Jo', email: 'jo+test@example.org', subject: 'Hello', message: 'Line 1\nLine 2' }
let address = 0
function contact(body, headers = {}) {
  return POST(new Request('https://club.example/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Real-IP': `192.0.2.${++address}`, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }))
}

test('only signed contact requests reach the club, with a fixed inbox and visitor Reply-To', async () => {
  const sent = []
  const cache = new Map()
  const code = readFileSync(new URL('../integrations/google-mail/Contact.gs', import.meta.url), 'utf8')
  const post = runInNewContext(code + '\n;doPost', {
    MailApp: { sendEmail: item => sent.push(item), getRemainingDailyQuota: () => 1 },
    ContentService: { MimeType: {}, createTextOutput: text => ({ setMimeType: () => JSON.parse(text) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => process.env[key] }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: key => cache.get(key), put: (key, value) => cache.set(key, value) }) },
    Utilities: {
      Charset: { UTF_8: 'utf8' },
      computeHmacSha256Signature: (payload, secret) => createHmac('sha256', secret).update(payload).digest(),
      base64Encode: bytes => bytes.toString('base64'),
    },
  })
  const submit = data => post({ postData: { contents: JSON.stringify(data) } }).ok
  const response = await contact({ ...message, probe: true, to: 'other@example.org' }, { Origin: 'https://club.example' })
  assert.equal(response.status, 200)
  const envelope = JSON.parse(fetch.mock.calls[0].arguments[1].body)
  assert.equal(submit({ ...envelope, payload: envelope.payload.replace('Hello', 'changed') }), false)
  assert.equal(submit(envelope), true)
  assert.equal(submit(envelope), false)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].to, CLUB_EMAIL)
  assert.equal(sent[0].replyTo, message.email)
  assert.equal(sent[0].subject, '[Contact] Hello')
  assert.ok(sent[0].body.startsWith(message.message))
  assert.equal(sent[0].htmlBody, undefined)
})

test('partner requests use the signed contact inbox with the organization in the subject', async () => {
  const request = partnershipSchema.parse({
    name: ' Jo ', email: 'partnership@example.org', organization: ' Campus Builders ',
    message: 'Let’s host a workshop.', subject: 'Ignore this', to: 'other@example.org',
  })
  assert.deepEqual(request, {
    name: 'Jo', email: 'partnership@example.org', subject: 'Partnership request — Campus Builders',
    message: 'Let’s host a workshop.',
  })
  await sendMessage(request)
  const [url, options] = fetch.mock.calls[0].arguments
  assert.equal(url, '/api/contact')
  const response = await contact(options.body)
  assert.equal(response.status, 200)
  const { payload, signature } = JSON.parse(fetch.mock.calls[1].arguments[1].body)
  assert.equal(signature, createHmac('sha256', process.env.CONTACT_SCRIPT_SECRET).update(payload).digest('base64'))
  const { id, sentAt, ...delivered } = JSON.parse(payload)
  assert.ok(id && sentAt)
  assert.deepEqual(delivered, request)
})

test('partner requests require four valid fields and fit within email subject limits', () => {
  const valid = { ...message, organization: 'A'.repeat(LIMITS.organization) }
  const request = partnershipSchema.parse(valid)
  assert.equal(request.subject.length, LIMITS.subject)
  assert.equal(contactSchema.safeParse(request).success, true)
  for (const [field, value] of [
    ['name', ' '], ['email', 'invalid'], ['message', '  '], ['organization', ' '],
    ['organization', 'Club\nCc: other@example.org'], ['organization', valid.organization + 'X'],
  ]) {
    const result = partnershipSchema.safeParse({ ...valid, [field]: value })
    assert.deepEqual(result.error?.issues.map(issue => issue.path[0]), [field])
  }
  assert.equal(fetch.mock.callCount(), 0)
})

test('contact rejects foreign origins, unexpected content types, oversized and malformed input', async () => {
  assert.equal((await contact(message, { Origin: 'https://elsewhere.example' })).status, 403)
  assert.equal((await contact(message, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await contact(' '.repeat(16385))).status, 413)
  assert.equal((await contact(message, { 'Content-Length': '20000' })).status, 413)
  for (const body of [null, [], '{', { ...message, name: {} }, { ...message, subject: 'a'.repeat(151) },
    { ...message, subject: 'Hello\r\nNew line' }, { ...message, email: 'one,two@example.org' }]) {
    assert.equal((await contact(body)).status, 400)
  }
  assert.equal(fetch.mock.callCount(), 0)
})

test('the contact form and API accept a single mailbox and flag the same invalid reply addresses', async () => {
  assert.equal(contactSchema.safeParse(message).success, true)
  for (const email of ['one,two@example.org', 'jo..test@example.org', 'Jo <jo@example.org>']) {
    const input = { ...message, email }
    const parsed = contactSchema.safeParse(input)
    assert.deepEqual(parsed.error?.issues.map(issue => issue.path[0]), ['email'])
    const response = await contact(input)
    assert.equal(response.status, 400)
    const body = await response.json()
    assert.deepEqual(body.fields, ['email'])
    assert.deepEqual(body.errors, { email: ['Enter a valid email.'] })
  }
  assert.equal(fetch.mock.callCount(), 0)
})

test('contact honeypots drop messages, and repeated attempts from one visitor get a retry delay', async () => {
  const headers = { 'X-Real-IP': '198.51.100.1' }
  const trapped = { ...message, website: 'filled' }
  await sendMessage(trapped)
  for (let i = 0; i < 5; i++) assert.equal((await contact(trapped, headers)).status, 200)
  const response = await contact(trapped, headers)
  assert.equal(response.status, 429)
  assert.ok(Number(response.headers.get('Retry-After')) > 0)
  assert.equal(fetch.mock.callCount(), 0)
})

test('provider failures and timeouts expose no message or provider details', async t => {
  const log = t.mock.method(console, 'error', () => {})
  const input = { ...message, email: 'delivery@example.org' }
  for (const action of [async () => new Response('private details', { status: 422 }),
    async () => { throw new Error('private details') }]) {
    fetch.mock.mockImplementation(action)
    const response = await contact(input)
    assert.equal(response.status, 502)
    assert.deepEqual(await response.json(), { ok: false, error: 'send_failed' })
  }
  assert.doesNotMatch(JSON.stringify(log.mock.calls.map(call => call.arguments)), /private details|delivery@/)
})

test('contact reads only the signed script response from Google and fails closed', async t => {
  t.mock.method(console, 'error', () => {})
  fetch.mock.mockImplementationOnce(async () => Response.redirect('https://script.googleusercontent.com/macros/echo'))
  assert.equal((await contact({ ...message, email: 'redirect@example.org' })).status, 200)
  assert.equal(fetch.mock.calls[1].arguments[1].body, undefined)
  fetch.mock.mockImplementationOnce(async () => Response.redirect('https://other.example/'))
  assert.equal((await contact({ ...message, email: 'other@example.org' })).status, 502)
  fetch.mock.mockImplementationOnce(async () => Response.json({ ok: false }))
  assert.equal((await contact({ ...message, email: 'rejected@example.org' })).status, 502)
  delete process.env.CONTACT_SCRIPT_SECRET
  assert.equal((await contact(message)).status, 500)
  assert.equal(fetch.mock.callCount(), 4)
})

// Each .gs file is its own Apps Script deployment. Provide in-memory versions
// of the Google services used by the handlers, including the sheet header row.
function deployment(name, destination = name) {
  const cache = new Map()
  const tabs = new Map()
  const properties = new Map([['SPREADSHEET_ID', destination]])
  let inEditor = false
  const book = {
    getId: () => name,
    getSheets: () => [...tabs.values()],
    getSheetByName: key => tabs.get(key),
    insertSheet(key) {
      const rows = []
      const sheet = {
        rows,
        getLastRow: () => rows.length,
        getLastColumn: () => rows[0]?.length ?? 0,
        getMaxColumns: () => 26,
        setFrozenRows() {},
        appendRow: row => rows.push([...row]),
        getRange: (_, column) => ({
          getValues: () => [rows[0]],
          setValues([values]) { rows[0].splice(column - 1, 0, ...values); return this },
          setNumberFormat() { return this },
          setFontWeight() {},
        }),
      }
      tabs.set(key, sheet)
      return sheet
    },
  }
  const code = readFileSync(new URL(`../integrations/google-sheets/${name}.gs`, import.meta.url), 'utf8')
  const settings = name === 'Code'
    ? 'allDepartments: DEPARTMENTS, closedDepartments: CLOSED_DEPARTMENTS'
    : 'allowedEvents: ALLOWED_EVENTS'
  const { post, setupAndTest, ...config } = runInNewContext(`${code}\n;({ post: doPost, setupAndTest, ${settings} })`, {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: key => properties.get(key),
        setProperty: (key, value) => properties.set(key, value),
      }),
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => inEditor ? book : null,
      openById(id) {
        if (id !== name) throw new Error('Incorrect destination')
        return book
      },
      flush() {},
    },
    ContentService: {
      MimeType: {},
      createTextOutput: text => ({ setMimeType() { return this }, getContent: () => text }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: key => cache.get(key), put: (key, value) => cache.set(key, value) }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      computeDigest: (algorithm, value) => createHash(algorithm).update(value).digest(),
      base64EncodeWebSafe: value => value.toString('base64url'),
    },
  })
  return {
    tabs,
    ...config,
    runSetup() {
      inEditor = true
      try {
        setupAndTest()
      } finally {
        inEditor = false
      }
    },
    submit(data) {
      const contents = JSON.stringify(data)
      return JSON.parse(post({ postData: { contents }, contentLength: Buffer.byteLength(contents) }).getContent())
    },
  }
}

const application = {
  id: 'application-1', name: 'Jo', college: 'TSU', year: '1st Year', email: message.email,
  department: 'N/A (Member only)', facebook: 'https://facebook.com/test', reason: '=1+1',
}
const registration = {
  id: 'entry-1', event: 'mock-workshop', email: message.email,
  rows: [['Email', message.email], ['Notes', '=1+1']],
}

test('editor setup binds each web app and labels its test without opening registration', () => {
  const join = deployment('Code', null)
  assert.equal(join.submit(application).ok, false)
  assert.equal(join.tabs.size, 0)
  join.runSetup()
  assert.equal(join.tabs.get('Applications').rows[1][1], "'GENESIS SETUP TEST")
  assert.equal(join.submit(application).ok, true)
  const events = deployment('Registrations', null)
  events.runSetup()
  assert.equal(events.tabs.get('setup-test').rows[1][1], "'GENESIS SETUP TEST")
  assert.equal(events.submit({ ...registration, event: 'setup-test', allowedEvents: ['setup-test'] }).error, 'closed')
  assert.equal(events.tabs.get('setup-test').rows.length, 2)
})

test('setup refuses to redirect an existing binding and Join refuses mismatched headers', () => {
  for (const name of ['Code', 'Registrations']) {
    const app = deployment(name, 'other-sheet')
    assert.throws(app.runSetup, /configured/)
    assert.equal(app.tabs.size, 0)
  }
  const join = deployment('Code')
  join.runSetup()
  const { rows } = join.tabs.get('Applications')
  rows[0][4] = 'Unexpected'
  assert.equal(join.submit(application).ok, false)
  assert.equal(rows.length, 2)
})

// Change only this test's in-memory copy, so successful sign-ups can be
// tested even when the public schedule has no open registrations.
function mockRegistrations(...slugs) {
  const app = deployment('Registrations')
  app.allowedEvents.splice(0, app.allowedEvents.length, ...slugs)
  return app
}

test('Join and Apps Script agree on recognized departments and which ones are recruiting', async () => {
  // Use Vite to load the same team data as the site, including its portrait imports.
  const config = { resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } } }
  const { module: { departments } } = await runnerImport('./src/features/team/data/departments.js', config)
  const { module: { DEPARTMENTS, MEMBERSHIP } } = await runnerImport('./src/features/join/fields.js', config)
  const { allDepartments, closedDepartments } = deployment('Code')
  const teams = departments.filter(team => team.application)
  assert.deepEqual([...allDepartments].sort(), [MEMBERSHIP, ...teams.map(team => team.application)].sort())
  assert.deepEqual([...closedDepartments].sort(), teams.filter(team => !team.recruiting).map(team => team.application).sort())
  const open = [...allDepartments].filter(option => !closedDepartments.includes(option))
  assert.deepEqual([...DEPARTMENTS].sort(), open.sort())
})

test('Join accepts an open department and rejects a closed one in the same deployment', () => {
  const { submit, tabs, allDepartments, closedDepartments } = deployment('Code')
  allDepartments.push('Mock open team', 'Mock closed team')
  closedDepartments.push('Mock closed team')
  assert.equal(submit({ ...application, department: 'Mock closed team' }).error, 'closed')
  assert.equal(tabs.size, 0)
  assert.equal(submit({ ...application, department: 'Mock open team' }).ok, true)
  assert.equal(tabs.get('Applications').rows[1][6], "'Mock open team")
})

test('Join accepts general members and keeps retries and answers safe', () => {
  const { submit, tabs } = deployment('Code')
  assert.equal(submit({ ...application, website: 'filled' }).ok, true)
  assert.equal(submit({ ...application, extra: 'x'.repeat(16384) }).ok, false)
  assert.equal(tabs.size, 0)
  assert.equal(submit(application).ok, true)
  assert.equal(submit(application).ok, true)
  const { rows } = tabs.get('Applications')
  assert.equal(rows.length, 2)
  assert.equal(rows[1].at(-1), "'=1+1")
})

test('stale Join and event forms distinguish a closed application from a temporary failure', async () => {
  const config = {
    define: {
      'import.meta.env.VITE_JOIN_SHEET_URL': JSON.stringify('https://mock.invalid/join'),
      'import.meta.env.VITE_EVENTS_SHEET_URL': JSON.stringify('https://mock.invalid/registration'),
    },
  }
  const { module: { submitApplication } } = await runnerImport('./src/features/join/submitApplication.js', config)
  const { module: { submitRegistration } } = await runnerImport('./src/features/events/registration.js', config)
  fetch.mock.mockImplementation(async () => Response.json({ ok: false, error: 'closed' }))
  await assert.rejects(submitApplication(application), { message: 'closed' })
  const event = { slug: registration.event, title: 'Mock event' }
  const form = [{ fields: [{ type: 'email', name: 'email', label: 'Email' }] }]
  await assert.rejects(submitRegistration({ event, form, values: message, id: registration.id }), { message: 'closed' })
})

test('the Apps Script allowlist matches the website’s internal registration forms', () => {
  const { submit, tabs, allowedEvents } = deployment('Registrations')
  const internal = EVENTS.filter(event => event.registration && !event.registration.url).map(event => event.slug)
  assert.deepEqual([...allowedEvents].sort(), internal.sort())
  for (const { slug } of EVENTS) {
    if (!internal.includes(slug)) assert.equal(submit({ ...registration, event: slug }).error, 'closed')
  }
  assert.equal(tabs.size, 0)
})

test('individual and team forms save their actual question labels and answers in separate tabs', async () => {
  const config = { define: { 'import.meta.env.VITE_EVENTS_SHEET_URL': JSON.stringify('https://mock.invalid/registration') } }
  const { module: { submitRegistration } } = await runnerImport('./src/features/events/registration.js', config)
  const { module: { flatValues, registrationSchema } } = await runnerImport('./src/features/events/schema.js', config)
  const app = mockRegistrations('workshop', 'hackathon')
  fetch.mock.mockImplementation(async (_, request) => Response.json(app.submit(JSON.parse(request.body))))
  const member = { name: 'Test lead', email: 'lead@example.invalid', school: 'Test', course: 'IT', year: '1st' }
  const other = { ...member, name: 'Test member', email: 'other@example.invalid' }
  const cases = [
    ['workshop', basicForm(), { ...member, member: 'Not yet', consent: true }, 'Student email', member.email],
    ['hackathon', hackathonForm(), {
      teamSize: 'Team of 2', teamName: 'Example', members: [member, other],
      rule1: true, rule2: true, rule3: true, rule4: true,
    }, 'Member 2 · Student email', other.email],
  ]
  for (const [slug, form, values, label, email] of cases) {
    registrationSchema(form, values).parse(flatValues(values))
    await submitRegistration({ event: { slug, title: slug }, form, values, id: 'mock-entry' })
    const [headers, row] = app.tabs.get(slug).rows
    assert.equal(row[headers.indexOf(label)], "'" + email)
    assert.equal(row.length, headers.length)
  }
})

test('an empty allowlist closes registration and an active list rejects unlisted events', () => {
  for (const app of [mockRegistrations(), mockRegistrations('mock-seminar')]) {
    assert.equal(app.submit(registration).error, 'closed')
    assert.equal(app.tabs.size, 0)
  }
})

test('registration rejects unsafe headings, duplicates and missing contact data before creating a tab', () => {
  const { submit, tabs } = mockRegistrations(registration.event)
  for (const label of ['  =1+1', ' Submitted ', 'email', 'New\nLine', '+1']) {
    assert.equal(submit({ ...registration, rows: [...registration.rows, [label, 'test']] }).ok, false)
  }
  assert.equal(submit({ ...registration, email: 'different@example.org' }).ok, false)
  assert.equal(submit({ ...registration, website: 'filled' }).ok, true)
  assert.equal(submit({ ...registration, extra: 'x'.repeat(65536) }).ok, false)
  assert.equal(tabs.size, 0)
})

test('registration retries are scoped to one event, and email limits apply across distinct submissions', () => {
  const { submit, tabs } = mockRegistrations(registration.event, 'mock-seminar')
  assert.equal(submit(registration).ok, true)
  assert.equal(submit(registration).ok, true)
  assert.equal(submit({ ...registration, event: 'mock-seminar' }).ok, true)
  assert.equal(tabs.size, 2)
  const { rows } = tabs.get(registration.event)
  assert.equal(rows.length, 2)
  assert.equal(rows[1][2], "'=1+1")
  for (let i = 2; i <= 5; i++) assert.equal(submit({ ...registration, id: `entry-${i}` }).ok, true)
  assert.equal(submit({ ...registration, id: 'entry-6' }).error, 'rate_limited')
  assert.equal(rows.length, 6)
})
