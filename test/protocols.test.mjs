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

test('each protocol links to its original sources', () => {
  for (const protocol of protocols) {
    assert.ok(protocol.originalSources.length, `${protocol.id} has no original sources`)
    for (const source of protocol.originalSources) {
      assert.ok(source.title.trim(), `${protocol.id} has an untitled source`)
      assert.doesNotMatch(source.title, /^\[\d+\]/, `${protocol.id} has a citation number`)
      assert.equal(new URL(source.href).protocol, 'https:', `${protocol.id} has an insecure URL`)
    }
  }
})

test('original sources match the references cited by Zhang et al.', () => {
  const references = {
    20: 'https://developer.mastercard.com/mastercard-checkout-solutions/documentation/use-cases/agent-pay/',
    21: 'https://arxiv.org/abs/2507.19550',
    23: 'https://kite.foundation/whitepaper',
    26: 'https://arxiv.org/abs/2603.01179v2',
    27: 'https://arxiv.org/abs/2511.15712',
    50: 'https://eips.ethereum.org/EIPS/eip-8004',
    51: 'https://skyfire.xyz/',
    53: 'https://www.x402.org/x402-whitepaper.pdf',
    54: 'https://docs.stripe.com/payments/machine/mpp',
    55: 'https://docs.erc4337.io/index.html',
    56: 'https://doi.org/10.1109/BCCA66705.2025.11229558',
    57: 'https://doi.org/10.1109/REW66121.2025.00053',
    58: 'https://www.circle.com/nanopayments#features',
    59: 'https://tempo.xyz/',
    60: 'https://doi.org/10.36347/sjet.2026.v14i03.002',
    62: 'https://eips.ethereum.org/EIPS/eip-2612',
    64: 'https://docs.uniswap.org/contracts/permit2/overview',
  }

  for (const protocol of protocols.filter((p) => p.zhang)) {
    const cited = protocol.zhang.match(/\[([\d, ]+)\]/)
    assert.ok(cited, `${protocol.id} has no paper reference number`)
    for (const number of cited[1].split(',').map((value) => value.trim())) {
      assert.ok(
        protocol.originalSources.some((source) => source.href === references[number]),
        `${protocol.id} reference ${number}`,
      )
    }
  }
})
