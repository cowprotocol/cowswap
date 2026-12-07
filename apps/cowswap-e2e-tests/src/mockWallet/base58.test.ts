import assert from 'node:assert/strict'
import { test } from 'node:test'

import { encodeBase58 } from './base58'

test('encodes 32 zero bytes as the all-ones address', () => {
  // The System Program's address — the canonical check that leading zeros survive as '1's.
  assert.equal(encodeBase58(new Array(32).fill(0)), '11111111111111111111111111111111')
})

test('encodes a known key pair', () => {
  // Cross-checked against `bs58@5.0.0`'s own `encode`.
  assert.equal(encodeBase58([...Array(32).keys()]), '1thX6LZfHDZZKUs92febYZhYRcXddmzfzF2NvTkPNE')
})

test('encodes an all-0xff key', () => {
  const encoded = encodeBase58(new Array(32).fill(255))
  assert.equal(encoded, 'JEKNVnkbo3jma5nREBBJCDoXFVeKkD56V3xKrvRmWxFG')
})
