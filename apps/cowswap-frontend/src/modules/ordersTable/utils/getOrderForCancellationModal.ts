import type { Order } from 'legacy/state/orders/actions'

import type { ParsedOrder } from 'utils/orderUtils/parseOrder'

export function getOrderForCancellationModal(order: ParsedOrder, reduxOrders: Order[]): Order | undefined {
  if (order.isEoaTwapOrder && order.composableCowInfo?.isVirtualPart) return undefined

  return order.cancellationOrder ?? reduxOrders.find((item) => item.id === order.id)
}
