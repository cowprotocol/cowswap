import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getOrderFeeAmount } from './getOrderFeeAmount'

function buildOrder(chainId: SupportedChainId, feeAmount: string | undefined): Parameters<typeof getOrderFeeAmount>[0] {
  return { feeAmount, inputToken: { chainId } }
}

describe('getOrderFeeAmount', () => {
  it('keeps the fee of an EVM order', () => {
    expect(getOrderFeeAmount(buildOrder(SupportedChainId.MAINNET, '537'))).toBe('537')
  })

  it('ignores a fee stored on a Solana order', () => {
    expect(getOrderFeeAmount(buildOrder(SupportedChainId.SOLANA, '537'))).toBe('0')
  })

  it('falls back to zero when the order has no fee', () => {
    expect(getOrderFeeAmount(buildOrder(SupportedChainId.MAINNET, undefined))).toBe('0')
  })
})
