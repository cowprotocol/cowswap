import type { Order } from 'legacy/state/orders/actions'
import { isWaitAndSaveVolumeFee } from 'legacy/utils/waitAndSaveVolumeFee'

import { decodeAppData } from 'modules/appData'

/** The receipt can open after the form toggle has moved on, so the order itself is the signal. */
export function isWaitAndSaveOrder(
  order: Pick<Order, 'fullAppData' | 'waitAndSaveNextBatch' | 'waitAndSaveVolumeFee'> | undefined,
): boolean {
  if (!order) return false
  if (hasWaitAndSaveSnapshot(order)) return true

  return appDataEnablesWaitForCow(order.fullAppData)
}

function appDataEnablesWaitForCow(fullAppData: Order['fullAppData']): boolean {
  const doc = decodeAppData(fullAppData)
  if (!doc || typeof doc !== 'object' || !('metadata' in doc)) return false

  const metadata = doc.metadata
  if (!metadata || typeof metadata !== 'object' || !('enableWaitForCow' in metadata)) return false

  return (metadata as { enableWaitForCow?: unknown }).enableWaitForCow === true
}

function hasWaitAndSaveSnapshot(order: Pick<Order, 'waitAndSaveNextBatch' | 'waitAndSaveVolumeFee'>): boolean {
  return (
    (typeof order.waitAndSaveNextBatch === 'number' && Number.isFinite(order.waitAndSaveNextBatch)) ||
    isWaitAndSaveVolumeFee(order.waitAndSaveVolumeFee)
  )
}
