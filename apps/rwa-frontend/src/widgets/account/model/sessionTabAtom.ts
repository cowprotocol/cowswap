import { atom, type WritableAtom } from 'jotai'
import { atomWithStorage, createJSONStorage } from 'jotai/utils'

export function sessionTabAtom<T extends string>(
  storageKey: string,
  tabs: readonly T[],
  defaultTab: T,
): WritableAtom<T, [T], void> {
  const storage = getSessionStorage()
  const storedTabAtom = atomWithStorage<string>(
    storageKey,
    defaultTab,
    createJSONStorage<string>(() => storage),
  )

  const tabAtom = atom(
    (get): T => {
      const stored = get(storedTabAtom)

      return tabs.find((tab) => tab === stored) ?? defaultTab
    },
    (_get, set, tab: T) => set(storedTabAtom, tab),
  )

  let isPageOpen = false

  tabAtom.onMount = (setTab) => {
    isPageOpen = true

    return () => {
      isPageOpen = false
      // StrictMode unmounts and mounts again at once, which is not leaving the page
      queueMicrotask(() => {
        if (!isPageOpen) setTab(defaultTab)
      })
    }
  }

  return tabAtom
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
  let isFirstRead = true

  return {
    getItem: (key) =>
      accessStorage((storage) => {
        if (isFirstRead && !isThisPageReloaded()) storage.removeItem(key)
        isFirstRead = false

        return storage.getItem(key)
      }, null),
    setItem: (key, value) => accessStorage((storage) => storage.setItem(key, value), undefined),
    removeItem: (key) => accessStorage((storage) => storage.removeItem(key), undefined),
  }
}

function isThisPageReloaded(): boolean {
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]

  return navigation?.type === 'reload' && new URL(navigation.name).pathname === window.location.pathname
}
