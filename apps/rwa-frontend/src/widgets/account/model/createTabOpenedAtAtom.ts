import { type Atom, atom } from 'jotai'

/** Milliseconds, when the current tab was selected. Create one per page visit: an atom reused later keeps its old time */
export function createTabOpenedAtAtom(tabAtom: Atom<string>): Atom<number> {
  return atom((get) => {
    get(tabAtom)

    return Date.now()
  })
}
