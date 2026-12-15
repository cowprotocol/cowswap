import { USDC_MAINNET } from '@cowprotocol/common-const'
import { CurrencyAmount } from '@cowprotocol/currency'

import { formatWaitAndSaveAmount } from './formatWaitAndSaveAmount'

describe('formatWaitAndSaveAmount', () => {
  it('leaves the toggle empty when there is no USD price', () => {
    expect(formatWaitAndSaveAmount(null)).toBeUndefined()
    expect(formatWaitAndSaveAmount(undefined)).toBeUndefined()
    expect(formatWaitAndSaveAmount(CurrencyAmount.fromRawAmount(USDC_MAINNET, 0n))).toBeUndefined()
  })

  it('formats a priced protocol fee for the toggle', () => {
    expect(formatWaitAndSaveAmount(CurrencyAmount.fromRawAmount(USDC_MAINNET, 2_500000n))).toBe('$2.5')
  })

  it('keeps a sub-cent fee visible', () => {
    expect(formatWaitAndSaveAmount(CurrencyAmount.fromRawAmount(USDC_MAINNET, 1n))).toBe('<$0.01')
  })
})
