import { useAtomValue } from 'jotai'
import { useCallback } from 'react'

import { useCancelOrder } from 'common/hooks/useCancelOrder'

import { ordersTableStateAtom } from '../state/ordersTable.atoms'
import { getOrderForCancellationModal } from '../utils/getOrderForCancellationModal'

import type { OrderActions } from '../state/ordersTable.types'

/**
 * Returns a getter that maps an order to the callback opening the single-order cancellation modal.
 * The getter returns `null` when the order can't be cancelled individually (virtual EOA TWAP part,
 * unresolved raw order, or not cancellable), so callers can hide the action or fall back to bulk cancellation.
 */
export function useGetShowCancellationModal(): OrderActions['getShowCancellationModal'] {
  const { reduxOrders } = useAtomValue(ordersTableStateAtom)
  const cancelOrder = useCancelOrder()

  return useCallback(
    (order, renderRequest) => {
      const rawOrder = getOrderForCancellationModal(order, reduxOrders)

      return rawOrder ? cancelOrder(rawOrder, renderRequest) : null
    },
    [reduxOrders, cancelOrder],
  )
}
