import { atom } from 'jotai'

import { type KnownBalances } from '../lib/knownBalances'

export const knownBalancesAtom = atom<Partial<Record<string, KnownBalances>>>({})
