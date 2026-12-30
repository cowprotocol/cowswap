import type { CancellationModalContext } from './state'

let latestCancellationAttemptId = 0

export function createCancellationAttemptId(): number {
  latestCancellationAttemptId += 1
  return latestCancellationAttemptId
}

export function isCancellationRequestCurrent(
  context: Pick<CancellationModalContext, 'orderId' | 'isPendingSignature' | 'attemptId'>,
  orderId: string,
  attemptId: number,
): boolean {
  return context.orderId === orderId && context.isPendingSignature && context.attemptId === attemptId
}
