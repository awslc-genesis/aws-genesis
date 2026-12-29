import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runnerImport } from 'vite'

const { module: events } = await runnerImport('./src/features/events/eventUtils.js', { configFile: false })

test('AWSLC 101 uses its existing page and sends registration requests only to Luma', () => {
  const orientation = events.findEvent('aws-lc-101')
  assert.equal(orientation.registration.url, 'https://luma.com/m51a5hz7')
  assert.equal(orientation.registration.form, undefined)
  assert.equal(events.registrationState(orientation, '2027-01-08'), 'open')
  assert.match(orientation.registration.note, /approv/i)
  assert.equal(orientation.time, '12:00–5:00 PM PHT')
  assert.match(orientation.place, /Smith Hall AVR/)
  assert.ok(events.photoOf(orientation))
})

test('AWSLC 101 has artwork for both published speaker profiles', () => {
  const { speakers } = events.findEvent('aws-lc-101')
  for (const name of ['Gen Benedict C. Casio', 'Lady Charlote A. Nano']) {
    const speaker = speakers.find(profile => profile.name === name)
    assert.ok(speaker, name)
    assert.ok(events.photoOf(speaker), name)
    assert.ok(speaker.photoWidth > 0 && speaker.photoHeight > 0)
  }
})

test('AWSLC 101 sorts before undated events and closes after its Manila date', () => {
  const orientation = events.findEvent('aws-lc-101')
  const upcoming = events.upcomingEvents('2027-01-08')
  const undated = upcoming.findIndex(event => !event.date)
  assert.ok(upcoming.includes(orientation))
  assert.ok(undated === -1 || upcoming.indexOf(orientation) < undated)
  assert.deepEqual(events.stubDate(orientation), { day: '9', month: 'Jan 2027' })
  assert.equal(events.statusOf(orientation, '2027-01-09'), 'ongoing')
  assert.equal(events.registrationState(orientation, '2027-01-10'), 'closed')
  assert.ok(events.pastEvents('2027-01-10').includes(orientation))
})
