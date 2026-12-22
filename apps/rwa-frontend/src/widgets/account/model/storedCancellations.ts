import { isHash } from 'viem'

export interface StoredCancellation {
  chainId: number
  txHash: string
  /** ms */
  storedAt: number
}

export const CANCELLATIONS_STORAGE_KEY = 'rwaPendingCancellations:v1'

/** Past this, a transaction that never got mined must not keep its order from being cancelled again */
const MAX_AGE_MS = 60 * 60 * 1000

/** On-chain cancellations by order uid, without the expired ones. `now` in ms */
export function readStoredCancellations(now: number): Record<string, StoredCancellation> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(CANCELLATIONS_STORAGE_KEY) ?? '{}')

    if (typeof stored !== 'object' || stored === null) return {}

    return Object.fromEntries(
      Object.entries(stored).filter(
        (entry): entry is [string, StoredCancellation] =>
          isStoredCancellation(entry[1]) && now - entry[1].storedAt < MAX_AGE_MS,
      ),
    )
  } catch {
    return {}
  }
}

/** Removes the cancellation of `uid` when `cancellation` is `null` */
export function writeStoredCancellation(uid: string, cancellation: StoredCancellation | null): void {
  const { [uid]: previous, ...rest } = readStoredCancellations(Date.now())

  if (!previous && !cancellation) return

  try {
    localStorage.setItem(
      CANCELLATIONS_STORAGE_KEY,
      JSON.stringify(cancellation ? { ...rest, [uid]: cancellation } : rest),
    )
  } catch {
    // Storage can be unavailable (private mode, blocked site data): the cancellation still shows until a reload
  }
}

function isStoredCancellation(value: unknown): value is StoredCancellation {
  if (typeof value !== 'object' || value === null) return false

  const { chainId, txHash, storedAt } = value as Partial<Record<keyof StoredCancellation, unknown>>

  return typeof chainId === 'number' && isHash(String(txHash)) && typeof storedAt === 'number'
}
