import { isHash } from 'viem'

export interface StoredCancellation {
  chainId: number
  txHash: string
  storedAt: number
}

export const CANCELLATIONS_STORAGE_KEY = 'rwaPendingCancellations:v1'

const MAX_AGE_MS = 60 * 60 * 1000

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

export function writeStoredCancellation(uid: string, cancellation: StoredCancellation | null): void {
  const { [uid]: previous, ...rest } = readStoredCancellations(Date.now())

  if (!previous && !cancellation) return

  try {
    localStorage.setItem(
      CANCELLATIONS_STORAGE_KEY,
      JSON.stringify(cancellation ? { ...rest, [uid]: cancellation } : rest),
    )
  } catch {
    return
  }
}

function isStoredCancellation(value: unknown): value is StoredCancellation {
  if (typeof value !== 'object' || value === null) return false

  const { chainId, txHash, storedAt } = value as Partial<Record<keyof StoredCancellation, unknown>>

  return typeof chainId === 'number' && isHash(String(txHash)) && typeof storedAt === 'number'
}
