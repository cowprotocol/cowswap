import { OrderTabId } from 'entities/routes/routes.atom'

import type { OrderStatus } from 'legacy/state/orders/actions'

type OrderStatusValue = `${OrderStatus}`

const ORDER_TAB_BY_STATUS: Record<OrderStatusValue, OrderTabId> = {
  presignaturePending: OrderTabId.SIGNING,
  pending: OrderTabId.OPEN,
  creating: OrderTabId.OPEN,
  scheduled: OrderTabId.OPEN,
  fulfilled: OrderTabId.HISTORY,
  expired: OrderTabId.HISTORY,
  cancelled: OrderTabId.HISTORY,
  failed: OrderTabId.HISTORY,
}

export function getPlacedOrderTab(status: OrderStatusValue | undefined, isSigningOrder: boolean): OrderTabId {
  if (!status) return isSigningOrder ? OrderTabId.SIGNING : OrderTabId.OPEN

  return ORDER_TAB_BY_STATUS[status]
}
