import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coverage, protocols } from '../src/protocols.ts'

test('a primary role takes precedence over partial roles in the same layer', () => {
  const x402 = protocols.find((p) => p.id === 'x402')
  assert.equal(coverage(x402, 'L3', true), 'primary')
  assert.equal(coverage(x402, 'L3', false), 'primary')
  assert.equal(coverage(x402, 'accounting', true), 'partial')
  assert.equal(coverage(x402, 'accounting', false), null)
})

test('Permit2 has accounting coverage without an accounting entry in the matrix', () => {
  const permit = protocols.find((p) => p.id === 'eip2612-permit2')
  assert.equal(coverage(permit, 'accounting', true), 'partial')
  assert.equal(permit.placements.find((p) => p.stage === 'accounting').layer, null)
})
