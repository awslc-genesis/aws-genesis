import assert from 'node:assert/strict'
import { test } from 'node:test'

import { canReloadForChunk, isChunkLoadError, markChunkReload } from '../src/pages/ErrorPage/chunkError.js'

const memoryStorage = () => {
  const data = new Map()
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
}

test('isChunkLoadError recognises each browser and Vite', () => {
  const messages = [
    'Failed to fetch dynamically imported module: https://example.test/assets/About-abc.js',
    'error loading dynamically imported module: https://example.test/assets/About-abc.js',
    'Importing a module script failed.',
    'Unable to preload CSS for /assets/Home-abc.css',
  ]
  for (const message of messages) assert.equal(isChunkLoadError(new TypeError(message)), true, message)
})

test('isChunkLoadError ignores ordinary errors and non-errors', () => {
  assert.equal(isChunkLoadError(new Error('Cannot read properties of undefined')), false)
  assert.equal(isChunkLoadError({ status: 404, statusText: 'Not Found' }), false)
  assert.equal(isChunkLoadError(undefined), false)
  assert.equal(isChunkLoadError('Failed to fetch dynamically imported module'), false)
})

test('a chunk reload is allowed once per 10 seconds', () => {
  const storage = memoryStorage()
  assert.equal(canReloadForChunk(storage, 1_000), true)
  markChunkReload(storage, 1_000)
  assert.equal(canReloadForChunk(storage, 5_000), false)
  assert.equal(canReloadForChunk(storage, 10_999), false)
  assert.equal(canReloadForChunk(storage, 11_000), true)
})

test('a chunk reload never happens when storage is blocked', () => {
  const blocked = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } }
  assert.equal(canReloadForChunk(blocked, 1_000), false)
})
