import { useAtomValue } from 'jotai'
import { useCallback } from 'react'

import { useCancelOrder, type UseCancelOrderReturn } from 'common/hooks/useCancelOrder'
import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { ordersTableStateAtom } from '../state/ordersTable.atoms'

/**
 * Returns a getter that maps an order to the callback opening the single-order cancellation modal.
 * The getter returns `null` when the order can't be cancelled individually (virtual EOA TWAP part,
 * unresolved raw order, or not cancellable), so callers can hide the action or fall back to bulk cancellation.
 */
export function useGetShowCancellationModal(): (order: ParsedOrder) => UseCancelOrderReturn {
  const { reduxOrders } = useAtomValue(ordersTableStateAtom)
  const cancelOrder = useCancelOrder()

  return useCallback(
    (order: ParsedOrder) => {
      if (order.isEoaTwapOrder && order.composableCowInfo?.isVirtualPart) return null

      const rawOrder = order.cancellationOrder ?? reduxOrders.find((item) => item.id === order.id)

      return rawOrder ? cancelOrder(rawOrder) : null
    },
    [reduxOrders, cancelOrder],
  )
}
