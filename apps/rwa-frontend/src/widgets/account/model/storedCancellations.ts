import { isAddress, isHash } from 'viem'

import type { SentCancellation } from '../api/waitForCancellation'

export const CANCELLATIONS_STORAGE_KEY = 'rwaPendingCancellations:v1'

const MAX_AGE_MS = 60 * 60 * 1000

export function readStoredCancellations(now: number): Record<string, SentCancellation> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(CANCELLATIONS_STORAGE_KEY) ?? '{}')

    if (typeof stored !== 'object' || stored === null) return {}

    return Object.fromEntries(
      Object.entries(stored).filter(
        (entry): entry is [string, SentCancellation] =>
          isStoredCancellation(entry[1]) && now - entry[1].sentAt < MAX_AGE_MS,
      ),
    )
  } catch {
    return {}
  }
}

export function writeStoredCancellation(
  uid: string,
  cancellation: SentCancellation | null,
  replacedTxHash?: string,
): void {
  const { [uid]: stored, ...rest } = readStoredCancellations(Date.now())
  const isReplacedStored = !!stored && stored.txHash === replacedTxHash
  const isNewSubmission = !!cancellation && !replacedTxHash

  if (!isReplacedStored && !isNewSubmission) return

  try {
    localStorage.setItem(
      CANCELLATIONS_STORAGE_KEY,
      JSON.stringify(cancellation ? { ...rest, [uid]: cancellation } : rest),
    )
  } catch {
    return
  }
}

function isStoredCancellation(value: unknown): value is SentCancellation {
  if (typeof value !== 'object' || value === null) return false

  const { chainId, txHash, owner, sentAt } = value as Partial<Record<keyof SentCancellation, unknown>>

  return typeof chainId === 'number' && isHash(String(txHash)) && isAddress(String(owner)) && typeof sentAt === 'number'
}
