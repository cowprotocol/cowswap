import { delay, normalizeError } from '@cowprotocol/common-utils'

import { migrateRetiredTokenLists } from './migrateRetiredTokenLists'

/**
 * Keep the storage gate pending across transient migration failures: Jotai caches its initial read
 * promise, so rejecting it can strand the mounted atom even after storage recovers.
 * Retry outside the cross-tab lock; no storage consumer initializes an empty map while reads fail.
 */
export async function migrateTokenListsWithRetry(): Promise<string | void> {
  let retryDelay = 250
  while (true) {
    try {
      return await migrateRetiredTokenLists()
    } catch (err: unknown) {
      const error = normalizeError(err)
      console.error('[Migration] Could not read token list preferences, retrying:', error)
      await delay(retryDelay)
      retryDelay = Math.min(retryDelay * 2, 30_000)
    }
  }
}
