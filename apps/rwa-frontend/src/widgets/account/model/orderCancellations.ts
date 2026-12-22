import { atom } from 'jotai'

import type { CancellationType } from '../api/cancelOrder'
import type { OpenOrder } from '../api/openOrders'

/** `pending` until the API stops returning the order as open, which can be well after the transaction is mined */
export type OrderCancellation =
  | { status: 'signing'; type: CancellationType }
  | { status: 'pending'; type: 'soft' }
  | { status: 'pending'; type: 'hard'; txHash: string }
  | { status: 'failed'; type: CancellationType; error: string }

/** By order uid, applied to the open orders in `openOrdersQueryAtomFamily` */
export const orderCancellationsAtom = atom<Record<string, OrderCancellation>>({})

export const setOrderCancellationAtom = atom(null, (get, set, uid: string, cancellation: OrderCancellation | null) => {
  const { [uid]: _previous, ...rest } = get(orderCancellationsAtom)

  set(orderCancellationsAtom, cancellation ? { ...rest, [uid]: cancellation } : rest)
})

export function applyOrderCancellations(
  orders: OpenOrder[],
  cancellations: Record<string, OrderCancellation>,
): OpenOrder[] {
  return orders.map((order) =>
    cancellations[order.uid]?.status === 'pending' ? { ...order, isCancelling: true } : order,
  )
}

export const forgetFailedOrderCancellationAtom = atom(null, (get, set, uid: string) => {
  if (get(orderCancellationsAtom)[uid]?.status !== 'failed') return

  set(setOrderCancellationAtom, uid, null)
})
