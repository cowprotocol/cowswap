import type { CancellationModalContext } from './state'

export function isCancellationRequestCurrent(
  context: Pick<CancellationModalContext, 'orderId' | 'isPendingSignature'>,
  orderId: string,
): boolean {
  return context.orderId === orderId && context.isPendingSignature
}
