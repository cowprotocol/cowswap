import { atom } from 'jotai'

import { readStoredCancellations, writeStoredCancellation } from './storedCancellations'

import { isOrderClosed } from '../api/isOrderClosed'
import { REVERTED_CANCELLATION_ERROR, type SentCancellation, waitForCancellation } from '../api/waitForCancellation'

import type { CancellationType } from '../api/cancelOrder'
import type { OpenOrder } from '../api/openOrders'

export type OrderCancellation =
  | { status: 'signing'; type: CancellationType }
  | { status: 'pending'; type: 'soft' }
  | ({ status: 'pending'; type: 'hard'; isMined?: boolean } & SentCancellation)
  | { status: 'replaced'; type: 'hard' }
  | { status: 'failed'; type: CancellationType; error: string }

const cancellationsAtom = atom<Record<string, OrderCancellation>>({})

export const orderCancellationsAtom = atom(
  (get) => get(cancellationsAtom),
  (get, set) => {
    const updateCancellation = (uid: string, cancellation: OrderCancellation | null): void =>
      set(setOrderCancellationAtom, uid, cancellation)

    for (const [uid, cancellation] of Object.entries(readStoredCancellations())) {
      if (get(cancellationsAtom)[uid]) continue

      set(cancellationsAtom, (current) => ({
        ...current,
        [uid]: { status: 'pending', type: 'hard', ...cancellation },
      }))
      void resumeCancellation(uid, cancellation, updateCancellation)
      void forgetClosedOrder(uid, cancellation)
    }
  },
)

orderCancellationsAtom.onMount = (resume) => resume()

export const setOrderCancellationAtom = atom(null, (get, set, uid: string, cancellation: OrderCancellation | null) => {
  const { [uid]: previous, ...rest } = get(cancellationsAtom)

  set(cancellationsAtom, cancellation ? { ...rest, [uid]: cancellation } : rest)
  writeStoredCancellation(
    uid,
    cancellation?.status === 'pending' && cancellation.type === 'hard'
      ? {
          chainId: cancellation.chainId,
          txHash: cancellation.txHash,
          owner: cancellation.owner,
          sentAt: cancellation.sentAt,
        }
      : null,
    previous?.status === 'pending' && previous.type === 'hard' ? previous.txHash : undefined,
  )
})

export function applyOrderCancellations(
  orders: OpenOrder[],
  cancellations: Record<string, OrderCancellation>,
): OpenOrder[] {
  return orders
    .filter(({ uid, type }) => type !== 'twap' || !isCancellationMined(cancellations[uid]))
    .map((order) => (cancellations[order.uid]?.status === 'pending' ? { ...order, isCancelling: true } : order))
}

export const forgetFailedOrderCancellationAtom = atom(null, (get, set, uid: string) => {
  const status = get(orderCancellationsAtom)[uid]?.status

  if (status !== 'failed' && status !== 'replaced') return

  set(setOrderCancellationAtom, uid, null)
})

async function forgetClosedOrder(uid: string, { chainId, txHash }: SentCancellation): Promise<void> {
  if (await isOrderClosed(uid, chainId)) writeStoredCancellation(uid, null, txHash)
}

function isCancellationMined(cancellation: OrderCancellation | undefined): boolean {
  return cancellation?.status === 'pending' && cancellation.type === 'hard' && !!cancellation.isMined
}

async function resumeCancellation(
  uid: string,
  cancellation: SentCancellation,
  update: (uid: string, cancellation: OrderCancellation | null) => void,
): Promise<void> {
  try {
    const result = await waitForCancellation(cancellation)

    if (result === 'mined') update(uid, { status: 'pending', type: 'hard', ...cancellation, isMined: true })
    if (result === 'replaced') update(uid, { status: 'replaced', type: 'hard' })
    if (result === 'reverted') update(uid, { status: 'failed', type: 'hard', error: REVERTED_CANCELLATION_ERROR })
  } catch {
    return
  }
}
