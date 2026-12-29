import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

import { MENU_LINKS, NAV_LINKS } from '../src/config/navigation.js'

// Run the optional trigger with the actual website handler's validation,
// escaping and header checks. Nothing in this test contacts Google.
const script = ['Code', 'MembershipForm']
  .map(name => readFileSync(new URL(`../integrations/google-sheets/${name}.gs`, import.meta.url), 'utf8'))
  .join('\n')

function workbook() {
  const rows = [['Submitted', 'Name', 'College', 'Year', 'Email', 'Facebook', 'Department', 'Reason to join']]
  const submitted = new Date('2026-01-05T08:00:00Z')
  let locked = false
  const destination = {
    getLastRow: () => rows.length,
    getRange(row, column, count = 1, width = 1) {
      return {
        getValues: () => rows.slice(row - 1, row - 1 + count).map(line => line.slice(column - 1, column - 1 + width)),
        getValue: () => rows[row - 1][column - 1],
      }
    },
    appendRow(values) {
      assert.ok(locked)
      // Sheets hides the apostrophe used to force plain text.
      for (const value of values.slice(1)) assert.ok(value.startsWith("'"))
      rows.push([values[0], ...Array.from(values.slice(1), value => value.slice(1))])
    },
  }
  const book = { getId: () => 'workbook', getSheetByName: name => name === 'Applications' ? destination : null }
  const trigger = runInNewContext(script + '\nimportMembershipResponse', {
    Date,
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'workbook' }) },
    SpreadsheetApp: { openById: () => book, flush() { assert.ok(locked) } },
    LockService: { getScriptLock: () => ({
      waitLock() { assert.ok(!locked); locked = true },
      releaseLock() { locked = false },
    }) },
  })
  const headings = ['Timestamp', 'Email', 'College', 'Name', 'Year', 'Reason to join', 'Facebook link']
  const values = ['localized time', 'member@example.org', 'TSU', ' Jo ', '1st Year', '=1+1', 'facebook.com/jo']
  const source = {
    getName: () => 'Membership responses',
    getParent: () => book,
    getRange: () => ({ getValue: () => submitted, getValues: () => [headings] }),
  }
  const event = { range: { getSheet: () => source, getRow: () => 2 }, values }
  return { submit: () => trigger(event), rows, headings, source, submitted, values }
}

test('the menu links to Join once and leaves the dedicated footer button separate', () => {
  assert.equal(MENU_LINKS.filter(item => item.to === '/join').length, 1)
  assert.equal(NAV_LINKS.some(item => item.to === '/join'), false)
})

test('a reordered Forms response maps into the website columns once with the original time and safe text', () => {
  const { submit, submitted, rows, values } = workbook()
  submit()
  values[1] = 'MEMBER@example.org'
  submit()
  assert.equal(rows.length, 2)
  assert.deepEqual(rows[1], [
    submitted, 'Jo', 'TSU', '1st Year', 'member@example.org', 'https://facebook.com/jo', 'N/A (Member only)', '=1+1',
  ])
  values[1] = 'another@example.org'
  submit()
  assert.equal(rows.length, 3)
})

test('a collected email works and extra fields cannot choose a department or replace the timestamp', () => {
  const { submit, rows, headings, values, submitted } = workbook()
  headings[1] = 'Email Address'
  headings[6] = 'Facebook'
  headings.push('Department', 'Submitted')
  values.push('Tech Team', 'different timestamp')
  submit()
  assert.equal(rows[1][0], submitted)
  assert.equal(rows[1][4], 'member@example.org')
  assert.equal(rows[1][6], 'N/A (Member only)')
})

test('the trigger ignores other tabs and refuses a different workbook or a changed destination', () => {
  const { submit, source, rows } = workbook()
  source.getName = () => 'Event responses'
  submit()
  source.getName = () => 'Membership responses'
  rows[0][2] = 'Course'
  assert.throws(submit, /Unexpected application columns/)
  source.getParent = () => ({ getId: () => 'elsewhere' })
  assert.throws(submit, /binding/)
  assert.equal(rows.length, 1)
})

test('missing or ambiguous questions and invalid answers stay out of Applications', () => {
  const { submit, values, headings, rows } = workbook()
  headings[3] = 'Email Address'
  assert.throws(submit, /column for Name/)
  headings.push('Name')
  values.push('Jo')
  assert.throws(submit, /column for Email/)
  headings[3] = 'Other question'
  for (const [i, bad] of [[4, '6th Year'], [1, 'no-email'], [5, ''], [6, 'https://facebook.com.invalid/jo']]) {
    const initial = values[i]
    values[i] = bad
    assert.throws(submit, /membership answers/)
    values[i] = initial
  }
  assert.equal(rows.length, 1)
})
