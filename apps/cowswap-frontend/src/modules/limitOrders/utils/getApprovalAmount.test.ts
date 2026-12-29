import { USDC_MAINNET } from '@cowprotocol/common-const'
import { CurrencyAmount } from '@cowprotocol/currency'

import { getApprovalAmount } from './getApprovalAmount.utils'

import type { TradeFlowContext } from '../services/types'

const inputAmount = CurrencyAmount.fromRawAmount(USDC_MAINNET, '100')

function getContext(amountToApprove?: bigint): TradeFlowContext {
  return { amountToApprove, postOrderParams: { inputAmount } } as TradeFlowContext
}

describe('getApprovalAmount', () => {
  it.each([
    ['a custom amount above the sell amount', 200n, '200'],
    ['zero when no approval is needed', 0n, '0'],
    ['the sell amount when the approval amount is unknown', undefined, '100'],
  ])('returns %s', (_name, amountToApprove, expected) => {
    const result = getApprovalAmount(getContext(amountToApprove))

    expect(result?.quotient.toString()).toBe(expected)
    expect(result?.currency).toBe(USDC_MAINNET)
  })

  it('returns nothing without a trade context', () => {
    expect(getApprovalAmount(null)).toBeUndefined()
  })
})
