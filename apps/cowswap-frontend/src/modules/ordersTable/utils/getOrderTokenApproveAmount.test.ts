import { maxUint256 } from 'viem'

import { WETH_SEPOLIA, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getOrderTokenApproveAmount } from './getOrderTokenApproveAmount'

const WSOL = WRAPPED_NATIVE_CURRENCIES[SupportedChainId.SOLANA]
const sellAmount = '1000000'

function getAmount(token: typeof WSOL, isInfiniteApproveDisabled: boolean): string {
  return getOrderTokenApproveAmount({ token, sellAmount, isInfiniteApproveDisabled }).quotient.toString()
}

describe('getOrderTokenApproveAmount', () => {
  it('approves the unlimited amount by default', () => {
    expect(getAmount(WSOL, false)).toBe(maxUint256.toString())
  })

  it('approves only the sell amount on Solana when unlimited approval is disabled', () => {
    expect(getAmount(WSOL, true)).toBe(sellAmount)
  })

  it('keeps the unlimited amount on EVM chains', () => {
    expect(getAmount(WETH_SEPOLIA, true)).toBe(maxUint256.toString())
  })
})
