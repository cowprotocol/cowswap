import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getKnownOrderAllowance } from './getKnownOrderAllowance'

const { SOLANA, MAINNET } = SupportedChainId

describe('getKnownOrderAllowance', () => {
  it('reports a missing delegation of a self-paid Solana order', () => {
    expect(getKnownOrderAllowance(SOLANA, { isSponsored: false }, 0n)).toBe(0n)
  })

  it('treats a missing delegation as unknown when the order was placed elsewhere', () => {
    expect(getKnownOrderAllowance(SOLANA, {}, 0n)).toBeUndefined()
  })

  it('keeps an existing delegation of an order placed elsewhere', () => {
    expect(getKnownOrderAllowance(SOLANA, {}, 5n)).toBe(5n)
  })

  it('keeps a zero allowance on EVM chains', () => {
    expect(getKnownOrderAllowance(MAINNET, {}, 0n)).toBe(0n)
  })
})
