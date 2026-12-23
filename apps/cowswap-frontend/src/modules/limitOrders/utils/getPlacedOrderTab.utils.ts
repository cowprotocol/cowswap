import { OrderTabId } from 'entities/routes/routes.atom'

import { OrderStatus, PENDING_STATES } from 'legacy/state/orders/actions'

export function getPlacedOrderTab(status: OrderStatus | undefined, isSigningOrder: boolean): OrderTabId {
  if (!status) return isSigningOrder ? OrderTabId.SIGNING : OrderTabId.OPEN
  if (status === OrderStatus.PRESIGNATURE_PENDING) return OrderTabId.SIGNING

  return PENDING_STATES.includes(status) ? OrderTabId.OPEN : OrderTabId.HISTORY
}
