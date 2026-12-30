import { MAX_SOLANA_BATCH_CANCEL_ORDERS } from 'common/constants/common'
import { CancellableOrder } from 'common/utils/isOrderCancellable'
import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { isParsedOrder } from './orderTableGroupUtils'

import { OrderTableItem } from '../state/ordersTable.types'

export interface MenuCancellationRoute {
  singleOrder: ParsedOrder | undefined
  bulkOrders: CancellableOrder[]
}

export function getCancelAllMenuRoute({
  pendingOrders,
  cancellableOrders,
  isSolana,
}: {
  pendingOrders: ParsedOrder[]
  cancellableOrders: ParsedOrder[]
  isSolana: boolean
}): MenuCancellationRoute {
  // Solana batch cancellation bundles the orders into a single transaction, so "cancel all" is capped
  // the same way manual selection is (see useOrderActions) to keep that transaction from overflowing.
  const bulkOrders = isSolana ? cancellableOrders.slice(0, MAX_SOLANA_BATCH_CANCEL_ORDERS) : pendingOrders
  const singletonCandidates = isSolana ? bulkOrders : cancellableOrders

  return {
    singleOrder: singletonCandidates.length === 1 ? singletonCandidates[0] : undefined,
    bulkOrders,
  }
}

export function getCancelSelectedMenuRoute({
  ordersToCancel,
  pendingOrders,
  tableOrders,
}: {
  ordersToCancel: CancellableOrder[]
  pendingOrders: ParsedOrder[]
  tableOrders: OrderTableItem[]
}): MenuCancellationRoute {
  const selectedOrder = ordersToCancel.length === 1 ? ordersToCancel[0] : undefined
  const singleOrder = selectedOrder
    ? (pendingOrders.find((order) => order.id === selectedOrder.id) ?? findParsedOrder(tableOrders, selectedOrder.id))
    : undefined

  return {
    singleOrder,
    bulkOrders: ordersToCancel,
  }
}

function findParsedOrder(items: OrderTableItem[], orderId: string): ParsedOrder | undefined {
  for (const item of items) {
    if (isParsedOrder(item)) {
      if (item.id === orderId) return item
      continue
    }

    if (item.parent.id === orderId) return item.parent

    const childOrder = item.children.find((order) => order.id === orderId)
    if (childOrder) return childOrder
  }

  return undefined
}
