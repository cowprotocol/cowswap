import { getIsApprovalBundleOrder } from './getIsApprovalBundleOrder.utils'

const permitInfo = { type: 'eip-2612' as const, name: 'USDC', version: '2' }

describe('getIsApprovalBundleOrder', () => {
  it.each([
    ['bundles when the wallet can and there is no permit', {}, true],
    ['does not bundle when bundling is unavailable', { isBundleAvailable: false }, false],
    ['does not bundle on Solana', { isSolana: true }, false],
    ['prefers a permit', { tradeContext: { allowsOffchainSigning: true, permitInfo } }, false],
    [
      'bundles when the wallet cannot sign the permit',
      { tradeContext: { allowsOffchainSigning: false, permitInfo } },
      true,
    ],
  ])('%s', (_name, params, expected) => {
    expect(getIsApprovalBundleOrder({ tradeContext: null, isSolana: false, isBundleAvailable: true, ...params })).toBe(
      expected,
    )
  })
})
