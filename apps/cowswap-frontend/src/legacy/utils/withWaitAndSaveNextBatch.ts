import { isWaitAndSaveVolumeFee } from './waitAndSaveVolumeFee'

import type { WaitAndSaveVolumeFee } from '../state/orders/actions'

export function withWaitAndSaveNextBatch<
  T extends { waitAndSaveNextBatch?: number; waitAndSaveVolumeFee?: WaitAndSaveVolumeFee },
>(order: T, waitAndSaveNextBatch: number | undefined, waitAndSaveVolumeFee?: WaitAndSaveVolumeFee): T {
  const nextBatch =
    typeof waitAndSaveNextBatch === 'number' && Number.isFinite(waitAndSaveNextBatch) ? waitAndSaveNextBatch : undefined
  const volumeFee = isWaitAndSaveVolumeFee(waitAndSaveVolumeFee) ? waitAndSaveVolumeFee : undefined

  if (nextBatch === undefined && !volumeFee) return order

  return {
    ...order,
    ...(nextBatch !== undefined && { waitAndSaveNextBatch: nextBatch }),
    ...(volumeFee && { waitAndSaveVolumeFee: volumeFee }),
  }
}
