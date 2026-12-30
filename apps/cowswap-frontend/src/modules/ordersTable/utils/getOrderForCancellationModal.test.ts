import type { Order } from 'legacy/state/orders/actions'

import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { getOrderForCancellationModal } from './getOrderForCancellationModal'

import { ordersMock } from '../test/ordersTable.mock'

function buildParsedOrder(overrides: Partial<ParsedOrder> = {}): ParsedOrder {
  return {
    ...ordersMock[0],
    ...overrides,
  }
}

function buildRawOrder(id: string, owner = ordersMock[0].owner): Order {
  return { id, owner } as Order
}

describe('getOrderForCancellationModal', () => {
  it('prefers cancellationOrder over the matching redux order', () => {
    const reduxOrder = buildRawOrder('order-1')
    const cancellationOrder = buildRawOrder('order-1', '0xcancellation')
    const order = buildParsedOrder({ id: 'order-1', cancellationOrder })

    expect(getOrderForCancellationModal(order, [reduxOrder])).toBe(cancellationOrder)
  })

  it('falls back to the matching redux order', () => {
    const reduxOrder = buildRawOrder('order-1')
    const order = buildParsedOrder({ id: 'order-1' })

    expect(getOrderForCancellationModal(order, [reduxOrder])).toBe(reduxOrder)
  })

  it('returns undefined for a virtual EOA TWAP part', () => {
    const reduxOrder = buildRawOrder('part-1')
    const order = buildParsedOrder({
      id: 'part-1',
      isEoaTwapOrder: true,
      composableCowInfo: { isVirtualPart: true },
    })

    expect(getOrderForCancellationModal(order, [reduxOrder])).toBeUndefined()
  })

  it('returns undefined when the raw order cannot be resolved', () => {
    const order = buildParsedOrder({ id: 'missing-order' })

    expect(getOrderForCancellationModal(order, [])).toBeUndefined()
  })
})
