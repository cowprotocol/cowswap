import { USDC_MAINNET, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { CurrencyAmount } from '@cowprotocol/currency'

import { isSameOrder } from './dcaReview.utils'
import { getDcaTiming } from './dcaTiming.utils'

const order = {
  receiver: USDC_MAINNET.address,
  sellAmount: CurrencyAmount.fromRawAmount(USDC_MAINNET, 10000000n),
  buyAmount: CurrencyAmount.fromRawAmount(WRAPPED_NATIVE_CURRENCIES[1], 10000n),
  startTime: 0,
  timeInterval: 86400,
  numOfParts: 10,
  span: 0,
}

it('requires a new review if signed terms change, even by one unit', () => {
  expect(isSameOrder(order, { ...order })).toBe(true)
  for (const change of [
    { buyAmount: CurrencyAmount.fromRawAmount(order.buyAmount.currency, 9999n) },
    { receiver: order.buyAmount.currency.address },
    { startTime: 1 },
    { timeInterval: 86401 },
    { numOfParts: 11 },
  ]) {
    expect(isSameOrder(order, { ...order, ...change })).toBe(false)
  }
})

it('expires at the scheduled second and ignores a custom start for a forced deadline', () => {
  const draft = { cadence: 'every1day', term: 7, customUnits: '', startsAt: '2030-01-01T00:00', limit: null } as const
  const start = Date.parse(draft.startsAt) / 1000
  expect(getDcaTiming(draft, order.sellAmount, start - 1, undefined).startInPast).toBe(false)
  expect(getDcaTiming(draft, order.sellAmount, start, undefined).startInPast).toBe(true)
  expect(getDcaTiming(draft, order.sellAmount, start, 2880)).toMatchObject({
    startInPast: false,
    schedule: { orderFields: { startTime: 0, numOfParts: 2 } },
  })
})
