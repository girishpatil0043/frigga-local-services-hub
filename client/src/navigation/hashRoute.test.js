import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildDetailsHash,
  buildListingHash,
  parseHashRoute,
} from './hashRoute.js'

test('listing hash round trips category and location filters', () => {
  const hash = buildListingHash({ category: 'Plumbing', location: 'Pune' })
  assert.deepEqual(parseHashRoute(hash).filters, {
    category: 'Plumbing',
    location: 'Pune',
  })
  assert.equal(parseHashRoute(hash).type, 'home')
})

test('details hash preserves filters and parses the business id', () => {
  const hash = buildDetailsHash('abc 123', {
    category: 'Plumbing',
    location: 'Pune',
  })
  const route = parseHashRoute(hash)

  assert.equal(route.type, 'details')
  assert.equal(route.id, 'abc 123')
  assert.deepEqual(route.filters, {
    category: 'Plumbing',
    location: 'Pune',
  })
})

test('empty filters do not add restrictive hash parameters', () => {
  assert.equal(buildListingHash({ category: '', location: '' }), '#/')
})
