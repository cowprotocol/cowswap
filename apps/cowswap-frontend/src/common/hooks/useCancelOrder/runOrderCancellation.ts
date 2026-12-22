import { SupportedChainId } from '@cowprotocol/cow-sdk'

import type { Order } from 'legacy/state/orders/actions'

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
  isCurrentRequest: () => boolean
  removeOrdersToCancel: (orderIds: string[]) => void
  onDismiss: () => void
}): Promise<void> {
  try {
    setContext({ isPendingSignature: true, error: null })
    await cancelFn(order)
    removeOrdersToCancel([order.id])

    if (isCurrentRequest()) {
      onDismiss()
    }
  } catch (err: unknown) {
    const failure = resolveCancellationFailure(isCurrentRequest(), err, chainId)

    if (!failure) return

    setContext(failure)
  }
}
