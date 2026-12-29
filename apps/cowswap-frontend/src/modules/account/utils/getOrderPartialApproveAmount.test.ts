import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { CurrencyAmount, Token } from '@cowprotocol/currency'

import { getOrderPartialApproveAmount } from './getOrderPartialApproveAmount'

const USDC = new Token(SupportedChainId.SOLANA, 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 6, 'USDC')
const USDT = new Token(SupportedChainId.SOLANA, 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', 6, 'USDT')

const orderAmount = CurrencyAmount.fromRawAmount(USDC, '1000')

describe('getOrderPartialApproveAmount', () => {
  it('uses the order amount when the user typed nothing', () => {
    expect(getOrderPartialApproveAmount(orderAmount, undefined)).toBe(orderAmount)
  })

  it('uses the typed amount when it covers the order', () => {
    const typed = CurrencyAmount.fromRawAmount(USDC, '2000')

    expect(getOrderPartialApproveAmount(orderAmount, typed)).toBe(typed)
  })

  it('ignores an amount typed for another token', () => {
    const typed = CurrencyAmount.fromRawAmount(USDT, '2000')

    expect(getOrderPartialApproveAmount(orderAmount, typed)).toBe(orderAmount)
  })

  it('ignores an amount that does not cover the order', () => {
    const typed = CurrencyAmount.fromRawAmount(USDC, '500')

    expect(getOrderPartialApproveAmount(orderAmount, typed)).toBe(orderAmount)
  })
})
