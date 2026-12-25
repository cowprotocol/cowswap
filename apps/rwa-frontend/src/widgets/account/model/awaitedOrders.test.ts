import { type AwaitedOrder, isAwaitingActivityOrder } from './awaitedOrders'

import type { Activity } from '../api/activity'

const NOW = 1_000_000
const ID = '0xawaited'
const OWNER = '0x00000000000000000000000000000000000000aA'
const TARGET = { owner: OWNER, scope: 'NVDA' }

function awaitedOrder(overrides: Partial<AwaitedOrder> = {}): AwaitedOrder {
  return { id: ID, owner: OWNER, scope: 'NVDA', until: NOW + 1, ...overrides }
}

function trade(orderUid: string): Activity {
  return { orderUid } as Activity
}

beforeEach(() => jest.spyOn(Date, 'now').mockReturnValue(NOW))
afterEach(() => jest.restoreAllMocks())

describe('isAwaitingActivityOrder', () => {
  it('is true until a trade of the order is listed', () => {
    expect(isAwaitingActivityOrder(awaitedOrder(), TARGET, undefined)).toBe(true)
    expect(isAwaitingActivityOrder(awaitedOrder(), TARGET, [trade('0xother')])).toBe(true)
    expect(isAwaitingActivityOrder(awaitedOrder(), TARGET, [trade(ID)])).toBe(false)
  })

  it('is false for another asset, or once the wait is over', () => {
    expect(isAwaitingActivityOrder(awaitedOrder(), { ...TARGET, scope: 'AAPL' }, [])).toBe(false)
    expect(isAwaitingActivityOrder(awaitedOrder({ until: NOW - 1 }), TARGET, [])).toBe(false)
  })
})
