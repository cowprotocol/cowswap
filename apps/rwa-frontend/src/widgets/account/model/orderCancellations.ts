import { atom } from 'jotai'

import { isHash } from 'viem'

import { readStoredCancellations, writeStoredCancellation } from './storedCancellations'

import { CANCELLATION_ERRORS, waitForSentCancellation } from '../api/waitForCancellation'

import type { CancellationType } from '../api/cancelOrder'
import type { OpenOrder } from '../api/openOrders'

/** `pending` until the API stops returning the order as open, which can be well after the transaction is mined */
export type OrderCancellation =
  | { status: 'signing'; type: CancellationType }
  | { status: 'pending'; type: 'soft' }
  | { status: 'pending'; type: 'hard'; chainId: number; txHash: string }
  | { status: 'failed'; type: CancellationType; error: string }

const cancellationsAtom = atom<Record<string, OrderCancellation>>({})

/** By order uid, applied to the open orders in `openOrdersQueryAtomFamily`. Resumes the stored ones once it is used */
export const orderCancellationsAtom = atom(
  (get) => get(cancellationsAtom),
  (get, set) => {
    const updateCancellation = (uid: string, cancellation: OrderCancellation | null): void =>
      set(setOrderCancellationAtom, uid, cancellation)

    for (const [uid, { chainId, txHash }] of Object.entries(readStoredCancellations(Date.now()))) {
      if (get(cancellationsAtom)[uid] || !isHash(txHash)) continue

      set(cancellationsAtom, (current) => ({
        ...current,
        [uid]: { status: 'pending', type: 'hard', chainId, txHash },
      }))
      void resumeCancellation(uid, chainId, txHash, updateCancellation)
    }
  },
)

orderCancellationsAtom.onMount = (resume) => resume()

export const setOrderCancellationAtom = atom(null, (get, set, uid: string, cancellation: OrderCancellation | null) => {
  const { [uid]: _previous, ...rest } = get(cancellationsAtom)

  set(cancellationsAtom, cancellation ? { ...rest, [uid]: cancellation } : rest)
  writeStoredCancellation(
    uid,
    cancellation?.status === 'pending' && cancellation.type === 'hard'
      ? { chainId: cancellation.chainId, txHash: cancellation.txHash, storedAt: Date.now() }
      : null,
  )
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

async function resumeCancellation(
  uid: string,
  chainId: number,
  txHash: `0x${string}`,
  update: (uid: string, cancellation: OrderCancellation | null) => void,
): Promise<void> {
  try {
    const result = await waitForSentCancellation({ chainId, txHash }, (repricedHash) =>
      update(uid, { status: 'pending', type: 'hard', chainId, txHash: repricedHash }),
    )

    if (result === 'rejected') update(uid, null)
    if (result === 'replaced' || result === 'reverted') {
      update(uid, { status: 'failed', type: 'hard', error: CANCELLATION_ERRORS[result] })
    }
  } catch {
    // Without a receipt the outcome is unknown, so the order stays cancelling until the API drops it
  }
}
