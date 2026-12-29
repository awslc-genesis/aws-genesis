import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allowIndexingFrom, siteUrlFrom, HOME_TITLE, ORGANIZATION, WEBSITE } from '../src/config/seo.js'

test('only an explicit true enables indexing', () => {
  for (const value of [undefined, '', 'false', '1', 'True']) {
    assert.equal(allowIndexingFrom({ VITE_ALLOW_INDEXING: value }), false)
  }
  assert.equal(allowIndexingFrom({ VITE_ALLOW_INDEXING: 'true' }), true)
})

test('page URLs use the live domain by default and strip trailing slashes from overrides', () => {
  assert.equal(siteUrlFrom({}), 'https://aws-genesis.dev')
  assert.equal(siteUrlFrom({ VITE_SITE_URL: 'https://club.example///' }), 'https://club.example')
})

test('the homepage identifies the campus and links the site to its publisher', () => {
  assert.match(HOME_TITLE, /Tarlac State University/)
  assert.equal(WEBSITE.publisher['@id'], ORGANIZATION['@id'])
  assert.equal(WEBSITE.url, ORGANIZATION.url)
  assert.ok(WEBSITE.alternateName.includes('AWSLC Genesis'))
})
