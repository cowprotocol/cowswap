import { CurrencyAmount, Token } from '@cowprotocol/currency'

import { toWaitAndSaveVolumeFee } from './waitAndSaveVolumeFee'

const TOKEN = new Token(1, '0x0000000000000000000000000000000000000001', 18, 'TKN')

describe('toWaitAndSaveVolumeFee', () => {
  it('keeps a sub-atom fee as a fraction', () => {
    const amount = CurrencyAmount.fromFractionalAmount(TOKEN, 1n, 2n)

    expect(toWaitAndSaveVolumeFee(amount)).toEqual({ numerator: '1', denominator: '2' })
  })

  it('omits a missing or zero fee', () => {
    expect(toWaitAndSaveVolumeFee(undefined)).toBeUndefined()
    expect(toWaitAndSaveVolumeFee(CurrencyAmount.fromRawAmount(TOKEN, 0n))).toBeUndefined()
  })
})
