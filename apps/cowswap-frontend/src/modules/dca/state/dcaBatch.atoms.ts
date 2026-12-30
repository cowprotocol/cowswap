import { atom } from 'jotai'

import { canonicalBatchScheduleAtom } from 'modules/trade'
import { isEoaTwapAtom } from 'modules/twap'

export const dcaBatchScheduleAtom = atom((get) => (get(isEoaTwapAtom) ? get(canonicalBatchScheduleAtom) : undefined))
