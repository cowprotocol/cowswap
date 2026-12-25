import { atom } from 'jotai'

import type { KnownBalancesByKey } from '../lib/knownBalances'

export const knownBalancesAtom = atom<KnownBalancesByKey>({})
