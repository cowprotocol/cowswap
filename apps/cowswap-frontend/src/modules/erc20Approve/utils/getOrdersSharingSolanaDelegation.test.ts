import { NATIVE_CURRENCIES, TokenWithLogo, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getOrdersSharingSolanaDelegation } from './getOrdersSharingSolanaDelegation'

const WSOL = WRAPPED_NATIVE_CURRENCIES[SupportedChainId.SOLANA]
const USDC = new TokenWithLogo(
  undefined,
  SupportedChainId.SOLANA,
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  6,
  'USDC',
  'USD Coin',
)

const usdcOrder = { id: 'usdc-1', inputToken: USDC }
const otherUsdcOrder = { id: 'usdc-2', inputToken: USDC }
const wsolOrder = { id: 'wsol', inputToken: WSOL }
const orders = [usdcOrder, otherUsdcOrder, wsolOrder]

describe('getOrdersSharingSolanaDelegation', () => {
  it('returns the orders selling the same token', () => {
    expect(getOrdersSharingSolanaDelegation(orders, USDC)).toEqual([usdcOrder, otherUsdcOrder])
  })

  it('leaves out the order being approved', () => {
    expect(getOrdersSharingSolanaDelegation(orders, USDC, usdcOrder.id)).toEqual([otherUsdcOrder])
  })

  it('matches wrapped SOL orders when selling native SOL', () => {
    expect(getOrdersSharingSolanaDelegation(orders, NATIVE_CURRENCIES[SupportedChainId.SOLANA])).toEqual([wsolOrder])
  })
})
