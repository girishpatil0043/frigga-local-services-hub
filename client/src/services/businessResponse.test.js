import test from 'node:test'
import assert from 'node:assert/strict'
import { parseBusinessesPayload } from './businessResponse.js'

test('extracts the businesses array from the API response object', () => {
  const businesses = [{ _id: '1', name: 'Demo Service' }]

  assert.deepEqual(
    parseBusinessesPayload({ success: true, data: businesses }),
    businesses,
  )
})

test('rejects missing or malformed business data', () => {
  assert.throws(
    () => parseBusinessesPayload({ success: true, data: {} }),
    /expected format/,
  )
  assert.throws(
    () => parseBusinessesPayload({ success: false, data: [] }),
    /expected format/,
  )
})
