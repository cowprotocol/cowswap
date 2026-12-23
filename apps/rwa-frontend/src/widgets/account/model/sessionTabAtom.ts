import { atom, type WritableAtom } from 'jotai'
import { atomWithStorage, createJSONStorage } from 'jotai/utils'

export function sessionTabAtom<T extends string>(
  storageKey: string,
  tabs: readonly T[],
  defaultTab: T,
): WritableAtom<T, [T], void> {
  const storedTabAtom = atomWithStorage<string>(storageKey, defaultTab, createJSONStorage<string>(getSessionStorage))

  return atom(
    (get): T => {
      const stored = get(storedTabAtom)

      return tabs.find((tab) => tab === stored) ?? defaultTab
    },
    (_get, set, tab: T) => set(storedTabAtom, tab),
  )
}

function accessStorage<T>(access: (storage: Storage) => T, fallback: T): T {
  if (typeof window === 'undefined') return fallback

  try {
    return access(window.sessionStorage)
  } catch {
    return fallback
  }
}

function getSessionStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  return {
    getItem: (key) => accessStorage((storage) => storage.getItem(key), null),
    setItem: (key, value) => accessStorage((storage) => storage.setItem(key, value), undefined),
    removeItem: (key) => accessStorage((storage) => storage.removeItem(key), undefined),
  }
}
