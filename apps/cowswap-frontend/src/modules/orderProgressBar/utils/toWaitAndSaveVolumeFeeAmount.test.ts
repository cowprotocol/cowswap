import { USDC_MAINNET } from '@cowprotocol/common-const'
import { OrderKind } from '@cowprotocol/cow-sdk'
import { CurrencyAmount, Token } from '@cowprotocol/currency'

import type { Order } from 'legacy/state/orders/actions'

import { toWaitAndSaveVolumeFeeAmount, toWaitAndSaveVolumeFeeFiatAmount } from './toWaitAndSaveVolumeFeeAmount'

const SELL = new Token(1, '0x0000000000000000000000000000000000000001', 18, 'SELL')
const BUY = new Token(1, '0x0000000000000000000000000000000000000002', 6, 'BUY')

function order(
  kind: OrderKind,
  fee?: Order['waitAndSaveVolumeFee'],
): Pick<Order, 'inputToken' | 'kind' | 'outputToken' | 'waitAndSaveVolumeFee'> {
  return { inputToken: SELL, kind, outputToken: BUY, waitAndSaveVolumeFee: fee }
}

describe('toWaitAndSaveVolumeFeeAmount', () => {
  it('prices a sell order fee in the buy token', () => {
    const amount = toWaitAndSaveVolumeFeeAmount(order(OrderKind.SELL, { token: { numerator: '1', denominator: '2' } }))

    expect(amount?.currency).toBe(BUY)
    expect(amount?.equalTo(CurrencyAmount.fromFractionalAmount(BUY, 1n, 2n))).toBe(true)
  })

  it('prices a buy order fee in the sell token', () => {
    const amount = toWaitAndSaveVolumeFeeAmount(order(OrderKind.BUY, { token: { numerator: '3', denominator: '1' } }))

    expect(amount?.currency).toBe(SELL)
    expect(amount?.equalTo(CurrencyAmount.fromRawAmount(SELL, 3n))).toBe(true)
  })

  it('returns undefined when the snapshot is missing or not a fraction', () => {
    expect(toWaitAndSaveVolumeFeeAmount(undefined)).toBeUndefined()
    expect(toWaitAndSaveVolumeFeeAmount(order(OrderKind.SELL))).toBeUndefined()
    expect(
      toWaitAndSaveVolumeFeeAmount(order(OrderKind.SELL, { token: { numerator: 'nope', denominator: '1' } })),
    ).toBeUndefined()
  })
})

describe('toWaitAndSaveVolumeFeeFiatAmount', () => {
  it('rebuilds the snapshotted USDC amount', () => {
    const amount = toWaitAndSaveVolumeFeeFiatAmount(
      order(OrderKind.SELL, {
        token: { numerator: '1', denominator: '1' },
        fiat: { numerator: '3', denominator: '2' },
      }),
    )

    expect(amount?.currency.equals(USDC_MAINNET)).toBe(true)
    expect(amount?.equalTo(CurrencyAmount.fromFractionalAmount(USDC_MAINNET, 3n, 2n))).toBe(true)
  })

  it('returns undefined when fiat was not snapshotted', () => {
    expect(
      toWaitAndSaveVolumeFeeFiatAmount(order(OrderKind.SELL, { token: { numerator: '1', denominator: '1' } })),
    ).toBeUndefined()
    expect(toWaitAndSaveVolumeFeeFiatAmount(undefined)).toBeUndefined()
  })
})
