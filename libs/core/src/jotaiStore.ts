import { atomWithStorage, createJSONStorage } from 'jotai/utils'
import { createStore } from 'jotai/vanilla'

import { AsyncStringStorage } from 'jotai/vanilla/utils/atomWithStorage'
import { createInstance } from 'localforage'

export const jotaiStore = createStore()

export const localForageJotai = createInstance({
  name: 'cowswap_jotai',
})

/**
 * atomWithStorage() has built-in feature to persist state between all tabs
 * To disable this feature we pass our own instance of storage
 * https://github.com/pmndrs/jotai/pull/1004/files
 *
 * Important!
 * In jotai@2.x they changed the fix above, and now we have to patch the subscribe method
 */
// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export const getJotaiIsolatedStorage = <T>() => {
  const storage = createJSONStorage<T>(() => localStorage)

  storage.subscribe = () => () => void 0

  return storage
}

/**
 * @param migrated an already-running migration into `key`, started once at module load. This does not run
 * it — the read just waits for it. The atom reads its key lazily on first access, which races that
 * migration: lose the race and the atom resolves to `initialValue`, then persists it over everything the
 * migration wrote. If the migration could read but not persist a converted snapshot, it may return
 * its serialized value as a fallback when the destination key is still missing.
 */
// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function atomWithIdbStorage<Value>(key: string, initialValue: Value, migrated?: Promise<string | void>) {
  const storage: AsyncStringStorage = {
    async getItem(key: string): Promise<string | null> {
      const fallback = await migrated
      const stored = await localForageJotai.getItem<string>(key)
      return stored ?? fallback ?? null
    },
    async setItem(key: string, newValue: string): Promise<void> {
      await migrated
      await localForageJotai.setItem(key, newValue)
    },
    async removeItem(key: string): Promise<void> {
      await migrated
      await localForageJotai.removeItem(key)
    },
  }

  return atomWithStorage<Value>(
    key,
    initialValue,
    createJSONStorage(() => storage),
    { getOnInit: true },
  )
}

/**
 * Creates a new jotai json storage which merges the existing local storage with given state
 *
 * By default, jotai returns the initial state when localStorage is unset
 * When it's set, though, it takes precedence, even if it doesn't contain info in the initial state.
 * This is why we merge the initial state with the localStorage info.
 *
 * Based on https://github.com/pmndrs/jotai/discussions/1357
 *
 * @returns jotai json storage with merged localStorage info and initial state.
 */
// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function getJotaiMergerStorage<T>() {
  const storage = createJSONStorage<T>(() => localStorage)

  // TODO: Add proper return type annotation
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  function getItem(key: string, initial: T) {
    const value = storage.getItem(key, initial)

    // `initial` comes first, as existing `value` should take precedence
    return { ...initial, ...value }
  }

  return { ...storage, getItem }
}

/**
 * Migrates a persisted `atomWithStorage` value from an old localStorage key to a new one.
 *
 * Storage keys get bumped (e.g. `my-atom:v3` -> `my-atom:v4`) when the persisted shape changes.
 * Without this, `atomWithStorage` finds nothing under the new key and silently falls back to the
 * atom's default value, discarding everything the user had previously saved under the old key.
 *
 * No-ops once the new key already exists, so it's safe to call on every module load.
 */
export function migrateLocalStorageKey<T extends object>(oldKey: string, newKey: string, patch: Partial<T>): void {
  if (typeof localStorage === 'undefined') return
  if (localStorage.getItem(newKey) !== null) return

  const oldValue = localStorage.getItem(oldKey)

  if (oldValue === null) return

  try {
    const parsed = JSON.parse(oldValue) as T

    localStorage.setItem(newKey, JSON.stringify({ ...parsed, ...patch }))
  } catch {
    // Malformed old value; leave the new key unset so the atom falls back to its default.
  }
}
