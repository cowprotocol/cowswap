import { atom, type Getter, type WritableAtom } from 'jotai'

import { atomEffect } from 'jotai-effect'

export interface AtomCacheAtom<Value>
  extends WritableAtom<
    Record<string, Value>,
    [Record<string, Value> | ((current: Record<string, Value>) => Record<string, Value>)],
    void
  > {
  readKey: (get: Getter, key: string) => Value | undefined
}

export interface AtomCacheOptions {
  /** How long a key stays after its last use, in milliseconds. */
  ttl: number
  /** Least recently used keys are dropped when a write would exceed this. */
  maxSize?: number
  /** When true, `readKey` refreshes that key. Writes refresh a key whose value changed. */
  updateLastUsedOnRead?: boolean
}

type CacheMap<Value> = Record<string, Value>
type CacheUpdate<Value> = CacheMap<Value> | ((current: CacheMap<Value>) => CacheMap<Value>)

/**
 * Record atom that remembers `lastUsed` per key.
 *
 * One timeout is set for the least recently used key. When it fires, that key is removed and the
 * next oldest key gets a timeout. A write refreshes keys whose value changed. `readKey` refreshes a
 * key only when `updateLastUsedOnRead` is set.
 */
export function atomCache<Value>(initialValue: CacheMap<Value>, options: AtomCacheOptions): AtomCacheAtom<Value> {
  const cacheAtom = atom(initialValue)
  const lastUsed = new Map<string, number>(Object.keys(initialValue).map((key) => [key, Date.now()]))

  let timeoutId = 0
  let removeKey: ((key: string, value: Value, usedAt: number) => void) | undefined

  const setTimeoutForOldestEntryExpiration = (cache: CacheMap<Value>): void => {
    window.clearTimeout(timeoutId)
    timeoutId = 0

    const remove = removeKey
    const oldest = oldestEntry(cache, lastUsed)

    if (!remove || !oldest) return

    const delayMs = oldest.usedAt + options.ttl - Date.now()
    if (delayMs <= 0) {
      remove(oldest.key, oldest.value, oldest.usedAt)
      return
    }

    timeoutId = window.setTimeout(() => {
      remove(oldest.key, oldest.value, oldest.usedAt)
    }, delayMs)
  }

  const evictionEffectAtom = atomEffect((get, set) => {
    const cache = get(cacheAtom)
    const expired = withoutExpired(cache, lastUsed, options.ttl, Date.now())

    removeKey = (key, value, usedAt) => {
      let nextCache: CacheMap<Value> | undefined

      set(cacheAtom, (current) => {
        if (current[key] !== value || lastUsed.get(key) !== usedAt) return current

        const next = { ...current }
        delete next[key]
        lastUsed.delete(key)
        nextCache = next
        return next
      })

      // The effect does not re-run inside this set, so schedule the next key here.
      if (nextCache) setTimeoutForOldestEntryExpiration(nextCache)
    }

    if (expired !== cache) {
      forgetUnusedKeys(expired, lastUsed)
      set(cacheAtom, expired)
      // The effect does not re-run inside this set, so schedule the next key here.
      setTimeoutForOldestEntryExpiration(expired)
      return () => {
        window.clearTimeout(timeoutId)
        timeoutId = 0
        removeKey = undefined
      }
    }

    setTimeoutForOldestEntryExpiration(cache)

    return () => {
      window.clearTimeout(timeoutId)
      timeoutId = 0
      removeKey = undefined
    }
  })

  function readKey(get: Getter, key: string): Value | undefined {
    const cache = get(cacheAtom)
    const value = cache[key]
    if (value === undefined || !options.updateLastUsedOnRead) return value

    lastUsed.set(key, Date.now())
    setTimeoutForOldestEntryExpiration(cache)
    return value
  }

  return Object.assign(
    atom(
      (get) => {
        get(evictionEffectAtom)
        return get(cacheAtom)
      },
      (get, set, update: CacheUpdate<Value>) => {
        const current = get(cacheAtom)
        const requested = typeof update === 'function' ? update(current) : update
        const now = Date.now()

        rememberWrites(current, requested, lastUsed, now)

        const next = capCache(requested, lastUsed, options, now)
        forgetUnusedKeys(next, lastUsed)
        if (next === current) return

        set(cacheAtom, next)
      },
    ),
    { readKey },
  )
}

function byLastUsed(lastUsed: Map<string, number>): (left: string, right: string) => number {
  return (left, right) => {
    const used = (lastUsed.get(left) ?? 0) - (lastUsed.get(right) ?? 0)
    if (used !== 0) return used
    if (left < right) return -1
    if (left > right) return 1

    return 0
  }
}

function capCache<Value>(
  cache: CacheMap<Value>,
  lastUsed: Map<string, number>,
  options: AtomCacheOptions,
  now: number,
): CacheMap<Value> {
  const alive = Object.keys(withoutExpired(cache, lastUsed, options.ttl, now))
  const maxSize = options.maxSize
  const kept =
    maxSize === undefined || alive.length <= maxSize
      ? alive
      : [...alive].sort(byLastUsed(lastUsed)).slice(alive.length - maxSize)

  if (kept.length === Object.keys(cache).length) return cache

  const next: CacheMap<Value> = {}
  for (const key of kept) {
    const value = cache[key]
    if (value !== undefined) next[key] = value
  }

  return next
}

function forgetUnusedKeys<Value>(cache: CacheMap<Value>, lastUsed: Map<string, number>): void {
  for (const key of lastUsed.keys()) {
    if (!(key in cache)) lastUsed.delete(key)
  }
}

function oldestEntry<Value>(
  cache: CacheMap<Value>,
  lastUsed: Map<string, number>,
): { key: string; usedAt: number; value: Value } | undefined {
  return Object.keys(cache)
    .sort(byLastUsed(lastUsed))
    .flatMap((key) => {
      const value = cache[key]
      const usedAt = lastUsed.get(key)
      if (value === undefined || usedAt === undefined) return []

      return { key, usedAt, value }
    })[0]
}

function rememberWrites<Value>(
  current: CacheMap<Value>,
  requested: CacheMap<Value>,
  lastUsed: Map<string, number>,
  now: number,
): void {
  for (const key of Object.keys(requested)) {
    if (current[key] !== requested[key]) lastUsed.set(key, now)
  }

  forgetUnusedKeys(requested, lastUsed)
}

function withoutExpired<Value>(
  cache: CacheMap<Value>,
  lastUsed: Map<string, number>,
  ttl: number,
  now: number,
): CacheMap<Value> {
  const expired = Object.keys(cache).filter((key) => {
    const usedAt = lastUsed.get(key)
    return usedAt !== undefined && now >= usedAt + ttl
  })
  if (expired.length === 0) return cache

  const next = { ...cache }
  expired.forEach((key) => {
    delete next[key]
  })
  return next
}
