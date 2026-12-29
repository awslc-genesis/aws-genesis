import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

import { EVENTS } from '../src/features/events/data/events.js'

const { module: { eventJsonLd } } = await runnerImport('./src/pages/EventDetail/eventJsonLd.js', {
  configFile: false,
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
})
const orientation = EVENTS.find(event => event.slug === 'aws-lc-101')

test('AWSLC 101 advertises the announced Manila schedule and actual venue without assuming a price', () => {
  const image = 'https://aws-genesis.dev/assets/awslc-101.jpg'
  const data = eventJsonLd(orientation, image)
  assert.equal(data['@type'], 'Event')
  assert.equal(data.name, orientation.title)
  assert.equal(new URL(data.url).pathname, '/events/aws-lc-101')
  assert.equal(new URL(data.url).origin, new URL(data.organizer.url).origin)
  assert.equal(data.startDate, '2027-01-09T12:00:00+08:00')
  assert.equal(data.endDate, '2027-01-09T17:00:00+08:00')
  assert.equal(data.location.name, 'Smith Hall AVR')
  assert.equal(data.location.address['@type'], 'PostalAddress')
  assert.equal(data.location.address.addressLocality, 'Tarlac City')
  assert.equal(data.location.address.addressCountry, 'PH')
  assert.equal(data.image, image)
  assert.ok(!('offers' in data))
})

test('undated sessions and incomplete or invalid event details do not produce event markup', () => {
  for (const event of EVENTS.filter(item => !item.date)) assert.equal(eventJsonLd(event), null)
  for (const change of [
    { date: undefined }, { date: 'TBA' }, { startTime: '13:00', endTime: '12:00' }, { place: undefined },
    { address: undefined }, { address: {} }, { mode: 'Online' },
  ]) {
    assert.equal(eventJsonLd({ ...orientation, ...change }), null)
  }
})

test('confirmed dates without hours do not imply a start time or end date', () => {
  const data = eventJsonLd({ ...orientation, time: undefined, startTime: undefined, endTime: undefined })
  assert.equal(data.startDate, orientation.date)
  assert.ok(!('endDate' in data))
  assert.ok(!('image' in data))
})
