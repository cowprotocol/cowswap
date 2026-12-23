import { SupportedChainId } from '@cowprotocol/cow-sdk'

import type { Order } from 'legacy/state/orders/actions'

import { createCancellationAttemptId } from './isCancellationRequestCurrent'
import { resolveCancellationFailure } from './resolveCancellationFailure'

import type { CancellationModalContext } from './state'

export async function runOrderCancellation({
  order,
  chainId,
  cancelFn,
  setContext,
  isCurrentRequest,
  removeOrdersToCancel,
  onDismiss,
}: {
  order: Order
  chainId: SupportedChainId | null | undefined
  cancelFn: (order: Order) => Promise<void>
  setContext: (state: Partial<CancellationModalContext>) => void
  isCurrentRequest: (attemptId: number) => boolean
  removeOrdersToCancel: (orderIds: string[]) => void
  onDismiss: () => void
}): Promise<void> {
  const attemptId = createCancellationAttemptId()

  try {
    setContext({ isPendingSignature: true, error: null, attemptId })
    await cancelFn(order)
    removeOrdersToCancel([order.id])

    if (isCurrentRequest(attemptId)) {
      onDismiss()
    }
  } catch (err: unknown) {
    const failure = resolveCancellationFailure(isCurrentRequest(attemptId), err, chainId)

    if (!failure) return

    setContext(failure)
  }
}
