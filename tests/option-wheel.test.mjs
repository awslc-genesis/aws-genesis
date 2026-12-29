import assert from 'node:assert/strict'
import { test } from 'node:test'

import { advanceWheel, closestTurn, scrollTarget, selectedRow } from '../src/components/ui/wheel-motion.js'
import { AWS_SERVICES } from '../src/pages/Home/services.js'

const count = AWS_SERVICES.length

test('a 120 Hz wheel burst cannot bank a long spin or delay a reversal', () => {
  let position = 0
  let target = 0
  for (let i = 0; i < 120; i++) {
    target = scrollTarget(position, target, 1)
    if (i % 2 === 1) position = advanceWheel(position, target, 1000 / 60, 200)
    assert.ok(target <= position + 2)
  }
  assert.ok(position > 0)
  target = scrollTarget(position, target, -0.25)
  assert.ok(target < position)
  assert.ok(advanceWheel(position, target, 16, 200) < position)
})

test('clicking a service uses the closest visible turn even after many rotations', () => {
  assert.equal(closestTurn(count - 1, 0.2, count), -1)
  assert.equal(closestTurn(0, count - 0.3, count), count)
  for (const position of [-102.8, -1.8, 0.2, 13.1, 501.4]) {
    for (let index = 0; index < count; index++) {
      const target = closestTurn(index, position, count)
      assert.ok(Math.abs(target - position) <= count / 2)
      assert.equal(selectedRow(target, count), index)
      assert.equal(closestTurn(index, target, count), target)
    }
  }
})

test('rapid retargeting selects the nearest rendered label and settles exactly', () => {
  let position = 0
  for (const index of [0, 4, 4, count - 1, 2, count - 1, 0, 3]) {
    const target = closestTurn(index, position, count)
    position = advanceWheel(position, target, 16, 200)
    const active = selectedRow(position, count)
    assert.ok(Math.abs(closestTurn(active, position, count) - position) <= 0.5)
  }
  for (let i = 0; i < 150; i++) position = advanceWheel(position, 3, 16, 200)
  assert.equal(position, 3)
  assert.equal(selectedRow(-0.8, count), count - 1)
})

test('early and delayed frames stay bounded, and reduced motion lands immediately', () => {
  assert.equal(advanceWheel(5, 6, -2, 200), 5)
  assert.equal(advanceWheel(5, 6, 4000, 200), advanceWheel(5, 6, 50, 200))
  assert.equal(advanceWheel(5, 6, 0, 0), 6)
})
