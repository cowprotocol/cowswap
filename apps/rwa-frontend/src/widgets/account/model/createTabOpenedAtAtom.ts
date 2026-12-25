import { type Atom, atom } from 'jotai'

/** Milliseconds, when an order was last placed or closed in the trade form */
export const ordersChangedAtAtom = atom(0)

/**
 * Milliseconds, data of the current tab from before this is out of date: when the tab was first opened, or when an
 * order last changed. Create one per page visit, it remembers the opened tabs
 */
export function createTabOpenedAtAtom(tabAtom: Atom<string>): Atom<number> {
  const openedAt = new Map<string, number>()

  return atom((get) => {
    const tab = get(tabAtom)
    const firstOpenedAt = openedAt.get(tab) ?? Date.now()
    openedAt.set(tab, firstOpenedAt)

    return Math.max(firstOpenedAt, get(ordersChangedAtAtom))
  })
}
