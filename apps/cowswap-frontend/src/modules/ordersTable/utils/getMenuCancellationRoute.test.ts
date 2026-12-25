import type { Order } from 'legacy/state/orders/actions'

import { MAX_SOLANA_BATCH_CANCEL_ORDERS } from 'common/constants/common'
import { CancellableOrder } from 'common/utils/isOrderCancellable'
import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { getCancelAllMenuRoute, getCancelSelectedMenuRoute } from './getMenuCancellationRoute'
import { getOrderForCancellationModal } from './getOrderForCancellationModal'

import { OrderTableItem } from '../state/ordersTable.types'
import { ordersMock } from '../test/ordersTable.mock'

function buildParsedOrder(id: string, overrides: Partial<ParsedOrder> = {}): ParsedOrder {
  return {
    ...ordersMock[0],
    id,
    ...overrides,
  }
}

function buildRawOrder(id: string, owner = ordersMock[0].owner): Order {
  return { id, owner } as Order
}

function resolveMenuCancellation(
  singleOrder: ParsedOrder | undefined,
  bulkOrders: CancellableOrder[],
  reduxOrders: Order[],
): { type: 'single'; rawOrder: Order } | { type: 'bulk'; orders: CancellableOrder[] } {
  const rawOrder = singleOrder ? getOrderForCancellationModal(singleOrder, reduxOrders) : undefined

  if (rawOrder) {
    return { type: 'single', rawOrder }
  }

  return { type: 'bulk', orders: bulkOrders }
}

function toCancellable(order: ParsedOrder): CancellableOrder {
  return {
    id: order.id,
    inputToken: order.inputToken,
    signingScheme: order.signingScheme,
    status: order.status,
    isCancelling: order.isCancelling,
  }
}

describe('getCancelAllMenuRoute', () => {
  it('uses the single-order modal when one order is pending', () => {
    const pendingOrder = buildParsedOrder('order-1')
    const reduxOrder = buildRawOrder('order-1')
    const route = getCancelAllMenuRoute({
      pendingOrders: [pendingOrder],
      cancellableOrders: [pendingOrder],
      isSolana: false,
    })

    expect(route.singleOrder).toBe(pendingOrder)
    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [reduxOrder])).toEqual({
      type: 'single',
      rawOrder: reduxOrder,
    })
  })

  it('prefers cancellationOrder over the redux order for a one-order Cancel all', () => {
    const reduxOrder = buildRawOrder('order-1')
    const cancellationOrder = buildRawOrder('order-1', '0xcancellation')
    const pendingOrder = buildParsedOrder('order-1', { cancellationOrder })
    const route = getCancelAllMenuRoute({
      pendingOrders: [pendingOrder],
      cancellableOrders: [pendingOrder],
      isSolana: false,
    })

    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [reduxOrder])).toEqual({
      type: 'single',
      rawOrder: cancellationOrder,
    })
  })

  it('keeps Cancel all on the bulk path for a virtual EOA TWAP part', () => {
    const pendingOrder = buildParsedOrder('part-1', {
      isEoaTwapOrder: true,
      composableCowInfo: { isVirtualPart: true },
    })
    const route = getCancelAllMenuRoute({
      pendingOrders: [pendingOrder],
      cancellableOrders: [pendingOrder],
      isSolana: false,
    })

    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [buildRawOrder('part-1')])).toEqual({
      type: 'bulk',
      orders: [pendingOrder],
    })
  })

  it('keeps Cancel all on the bulk path when two or more orders are pending', () => {
    const pendingOrders = [buildParsedOrder('order-1'), buildParsedOrder('order-2')]
    const route = getCancelAllMenuRoute({
      pendingOrders,
      cancellableOrders: pendingOrders,
      isSolana: false,
    })

    expect(route.singleOrder).toBeUndefined()
    expect(route.bulkOrders).toEqual(pendingOrders)
  })

  it('uses the single-order modal when only one pending order is cancellable', () => {
    const cancellableOrder = buildParsedOrder('order-1')
    const cancellingOrder = buildParsedOrder('order-2', { isCancelling: true })
    const reduxOrder = buildRawOrder('order-1')
    const route = getCancelAllMenuRoute({
      pendingOrders: [cancellableOrder, cancellingOrder],
      cancellableOrders: [cancellableOrder],
      isSolana: false,
    })

    expect(route.singleOrder).toBe(cancellableOrder)
    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [reduxOrder])).toEqual({
      type: 'single',
      rawOrder: reduxOrder,
    })
  })

  it('keeps Cancel all on the bulk path when the sole cancellable order cannot open the single-order modal', () => {
    const virtualPart = buildParsedOrder('part-1', {
      isEoaTwapOrder: true,
      composableCowInfo: { isVirtualPart: true },
    })
    const cancellingOrder = buildParsedOrder('order-2', { isCancelling: true })
    const pendingOrders = [virtualPart, cancellingOrder]
    const route = getCancelAllMenuRoute({
      pendingOrders,
      cancellableOrders: [virtualPart],
      isSolana: false,
    })

    expect(route.singleOrder).toBe(virtualPart)
    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [buildRawOrder('part-1')])).toEqual({
      type: 'bulk',
      orders: pendingOrders,
    })
  })

  it('uses the single-order modal for a one-order Solana Cancel all', () => {
    const pendingOrder = buildParsedOrder('solana-order')
    const reduxOrder = buildRawOrder('solana-order')
    const route = getCancelAllMenuRoute({
      pendingOrders: [pendingOrder],
      cancellableOrders: [pendingOrder],
      isSolana: true,
    })

    expect(route.singleOrder).toBe(pendingOrder)
    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [reduxOrder])).toEqual({
      type: 'single',
      rawOrder: reduxOrder,
    })
  })

  it('caps Solana Cancel all at the batch limit', () => {
    const cancellableOrders = Array.from({ length: MAX_SOLANA_BATCH_CANCEL_ORDERS + 1 }, (_, index) =>
      buildParsedOrder(`solana-order-${index}`),
    )
    const route = getCancelAllMenuRoute({
      pendingOrders: cancellableOrders,
      cancellableOrders,
      isSolana: true,
    })

    expect(route.singleOrder).toBeUndefined()
    expect(route.bulkOrders).toEqual(cancellableOrders.slice(0, MAX_SOLANA_BATCH_CANCEL_ORDERS))
  })
})

describe('getCancelSelectedMenuRoute', () => {
  it('uses the single-order modal when one order is selected', () => {
    const pendingOrder = buildParsedOrder('order-1')
    const reduxOrder = buildRawOrder('order-1')
    const selected = [toCancellable(pendingOrder)]
    const route = getCancelSelectedMenuRoute({
      ordersToCancel: selected,
      pendingOrders: [pendingOrder, buildParsedOrder('order-2')],
      tableOrders: [pendingOrder],
    })

    expect(route.singleOrder).toBe(pendingOrder)
    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [reduxOrder])).toEqual({
      type: 'single',
      rawOrder: reduxOrder,
    })
  })

  it('resolves a selected TWAP part through its cancellation order', () => {
    const parent = buildParsedOrder('parent-1')
    const cancellationOrder = buildRawOrder('child-1')
    const child = buildParsedOrder('child-1', { cancellationOrder })
    const tableOrders: OrderTableItem[] = [{ parent, children: [child] }]
    const selected = [toCancellable(child)]
    const route = getCancelSelectedMenuRoute({
      ordersToCancel: selected,
      pendingOrders: [parent],
      tableOrders,
    })

    expect(route.singleOrder).toBe(child)
    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [])).toEqual({
      type: 'single',
      rawOrder: cancellationOrder,
    })
  })

  it('keeps a multi-order selection on the bulk path', () => {
    const pendingOrders = [buildParsedOrder('order-1'), buildParsedOrder('order-2')]
    const selected = pendingOrders.map(toCancellable)
    const route = getCancelSelectedMenuRoute({
      ordersToCancel: selected,
      pendingOrders,
      tableOrders: pendingOrders,
    })

    expect(route.singleOrder).toBeUndefined()
    expect(route.bulkOrders).toEqual(selected)
  })

  it('falls back to the bulk path when a single selected order cannot be resolved', () => {
    const pendingOrder = buildParsedOrder('order-1')
    const selected = [{ ...toCancellable(pendingOrder), id: 'missing-order' }]
    const route = getCancelSelectedMenuRoute({
      ordersToCancel: selected,
      pendingOrders: [pendingOrder],
      tableOrders: [pendingOrder],
    })

    expect(route.singleOrder).toBeUndefined()
    expect(resolveMenuCancellation(route.singleOrder, route.bulkOrders, [])).toEqual({
      type: 'bulk',
      orders: selected,
    })
  })
})
