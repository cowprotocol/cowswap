import { USDC_MAINNET, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { CurrencyAmount } from '@cowprotocol/currency'

import { hasSameOrderTerms } from './dcaReview.utils'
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
  expect(hasSameOrderTerms(order, { ...order })).toBe(true)
  for (const change of [
    { buyAmount: CurrencyAmount.fromRawAmount(order.buyAmount.currency, 9999n) },
    { receiver: order.buyAmount.currency.address },
    { startTime: 1 },
    { timeInterval: 86401 },
    { numOfParts: 11 },
  ]) {
    expect(hasSameOrderTerms(order, { ...order, ...change })).toBe(false)
  }
})

it('expires at the scheduled second and ignores a custom start for a forced deadline', () => {
  const draft = {
    cadence: 'every1day',
    durationPreset: 7,
    customDurationInput: '',
    startDateInput: '2030-01-01T00:00',
    limit: null,
  } as const
  const start = Date.parse(draft.startDateInput) / 1000
  expect(getDcaTiming(draft, order.sellAmount, start - 1, undefined).isStartTooEarly).toBe(false)
  expect(getDcaTiming(draft, order.sellAmount, start, undefined).isStartTooEarly).toBe(true)
  expect(getDcaTiming(draft, order.sellAmount, start, 2880)).toMatchObject({
    isStartTooEarly: false,
    schedule: { orderFields: { startTime: 0, numOfParts: 2 } },
  })
})

describe('DCA batch timing', () => {
  const draft = {
    cadence: 'every1day',
    durationPreset: 7,
    customDurationInput: '',
    startDateInput: '2030-01-01T09:03',
  } as const
  const requested = Date.parse(draft.startDateInput) / 1000
  const batch = { nextBatch: requested - 180, intervalSeconds: 300 }
  const now = batch.nextBatch - 60
  const aligned = requested + 120

  it('uses the first eligible batch for the whole plan', () => {
    const { schedule } = getDcaTiming(draft, order.sellAmount, now, undefined, batch)
    expect(schedule).toMatchObject({
      orderFields: { startTime: aligned },
      firstPartStartTime: aligned,
      lastPartStartTime: aligned + 6 * 86400,
      validTo: aligned + 7 * 86400 - 1,
    })
  })
  it('keeps an exact boundary and respects the chain interval', () => {
    const exact = { nextBatch: requested - 120, intervalSeconds: 60 }
    expect(getDcaTiming(draft, order.sellAmount, now, undefined, exact).batchStart).toBe(requested)
  })
  it('expires at the aligned start without rolling the plan forward', () => {
    expect(
      getDcaTiming(draft, order.sellAmount, requested, undefined, { ...batch, nextBatch: aligned }).isStartTooEarly,
    ).toBe(false)
    expect(
      getDcaTiming(draft, order.sellAmount, aligned, undefined, { ...batch, nextBatch: aligned + 300 }).isStartTooEarly,
    ).toBe(true)
  })
  it('previews the next batch for Now but leaves placement free to advance after approval', () => {
    expect(
      getDcaTiming({ ...draft, startDateInput: '' }, order.sellAmount, now, undefined, batch).schedule,
    ).toMatchObject({
      orderFields: { startTime: 0 },
      firstPartStartTime: batch.nextBatch,
    })
  })
  it('keeps the requested time without an EOA batch schedule', () => {
    expect(getDcaTiming(draft, order.sellAmount, now, undefined).schedule).toMatchObject({
      orderFields: { startTime: requested },
    })
  })
})
