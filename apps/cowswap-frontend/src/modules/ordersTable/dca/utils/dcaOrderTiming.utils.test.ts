import { TwapOrderStatus, type TwapOrderItem } from 'modules/twap'

import { getDcaTiming } from './dcaOrderTiming.utils'

jest.mock('modules/dca', () => ({}))
jest.mock('modules/twap', () => jest.requireActual('../../../twap/types'))

const order: TwapOrderItem = {
  chainId: 1,
  id: 'plan',
  safeAddress: '',
  resolvedOwner: '',
  submissionDate: '',
  status: TwapOrderStatus.Pending,
  order: {
    sellToken: '',
    buyToken: '',
    receiver: '',
    appData: '',
    partSellAmount: '100',
    minPartLimit: '1',
    n: 3,
    t: 60,
    t0: 100,
    span: 30,
  },
  executionInfo: {
    confirmedPartsCount: 0,
    info: { executedBuyAmount: '0', executedSellAmount: '0', executedFee: '0' },
  },
}

describe('DCA progress', () => {
  it('distinguishes scheduled, open and expired windows including the final valid second', () => {
    expect(getDcaTiming(order, 99, 0)).toMatchObject({ scheduled: 3, open: 0, nextStart: 100 })
    expect(getDcaTiming(order, 129, 0)).toMatchObject({ scheduled: 2, open: 1, skipped: 0, nextStart: 160 })
    expect(getDcaTiming(order, 130, 0)).toMatchObject({ scheduled: 2, open: 0, skipped: 1 })
    expect(getDcaTiming(order, 250, 2)).toMatchObject({ scheduled: 0, open: 0, skipped: 1 })
  })
  it('does not count the current fill twice', () => {
    expect(getDcaTiming(order, 105, 1)).toMatchObject({ scheduled: 2, open: 0, skipped: 0 })
    expect(getDcaTiming(order, 165, 1).open).toBeUndefined()
  })
  it('reconciles an open or already filled part after skips by expiry, independent of page order', () => {
    const plan = { ...order, order: { ...order.order, n: 365 } }
    const now = 100 + 150 * 60
    const part = { id: 'part', expirationTime: new Date((now + 29) * 1000), status: 'pending' }
    expect(getDcaTiming(plan, now, 142, [part])).toMatchObject({
      open: 1,
      skipped: 8,
      scheduled: 214,
      currentOrderId: 'part',
    })
    expect(getDcaTiming(plan, now, 142, [{ ...part, status: 'fulfilled' }])).toMatchObject({
      open: 0,
      skipped: 9,
      scheduled: 214,
    })
    expect(getDcaTiming(plan, now, 142, []).nextStart).toBeUndefined()
    expect(
      getDcaTiming(plan, now, 142, [{ ...part, composableCowInfo: { isVirtualPart: true } }]).currentOrderId,
    ).toBeUndefined()
  })
  it('does not infer skips for cancelled plans or start before Safe execution', () => {
    expect(getDcaTiming({ ...order, status: TwapOrderStatus.Cancelled }, 301, 1).skipped).toBeUndefined()
    expect(getDcaTiming({ ...order, status: TwapOrderStatus.WaitSigning }, 301, 0)).toEqual({})
  })
})
