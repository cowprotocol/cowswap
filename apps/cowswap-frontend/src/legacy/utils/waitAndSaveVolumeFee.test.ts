import { CurrencyAmount, Token } from '@cowprotocol/currency'

import { toWaitAndSaveVolumeFee } from './waitAndSaveVolumeFee'

const TOKEN = new Token(1, '0x0000000000000000000000000000000000000001', 18, 'TKN')
const USDC = new Token(1, '0x0000000000000000000000000000000000000002', 6, 'USDC')

describe('toWaitAndSaveVolumeFee', () => {
  it('keeps a sub-atom fee as a fraction', () => {
    const amount = CurrencyAmount.fromFractionalAmount(TOKEN, 1n, 2n)

    expect(toWaitAndSaveVolumeFee(amount)).toEqual({ token: { numerator: '1', denominator: '2' } })
  })

  it('stores the form fiat amount when pricing is ready', () => {
    const amount = CurrencyAmount.fromRawAmount(TOKEN, 10n)
    const fiat = CurrencyAmount.fromFractionalAmount(USDC, 3n, 2n)

    expect(toWaitAndSaveVolumeFee(amount, fiat)).toEqual({
      token: { numerator: '10', denominator: '1' },
      fiat: { numerator: '3', denominator: '2' },
    })
  })

  it('omits fiat when the USD amount is missing or zero', () => {
    const amount = CurrencyAmount.fromRawAmount(TOKEN, 10n)

    expect(toWaitAndSaveVolumeFee(amount, null)).toEqual({ token: { numerator: '10', denominator: '1' } })
    expect(toWaitAndSaveVolumeFee(amount, CurrencyAmount.fromRawAmount(USDC, 0n))).toEqual({
      token: { numerator: '10', denominator: '1' },
    })
  })

  it('omits a missing or zero fee', () => {
    expect(toWaitAndSaveVolumeFee(undefined)).toBeUndefined()
    expect(toWaitAndSaveVolumeFee(CurrencyAmount.fromRawAmount(TOKEN, 0n))).toBeUndefined()
  })
})
