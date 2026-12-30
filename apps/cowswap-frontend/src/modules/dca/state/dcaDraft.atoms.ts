import { atom } from 'jotai'
import { selectAtom } from 'jotai/utils'

import type { CurrencyAmount, Fraction, Token } from '@cowprotocol/currency'

import type { ReceiveAmountInfo } from 'modules/trade'
import type { TWAPOrder } from 'modules/twap'

import { DCA_CADENCES, type DcaCadenceKey, type DcaSchedule } from '../utils/dcaSchedule.utils'

export interface DcaDraft {
  cadence: DcaCadenceKey
  term: number | 'custom' | null
  customUnits: string
  startsAt: string
  limit: {
    pair: string
    side: 'cap' | 'floor'
    value: string
    preset?: number
    isTypedValue?: boolean
    enteredInUsd?: boolean
  } | null
}

export const dcaDraftAtom = atom<DcaDraft>({
  cadence: 'every1day',
  term: null,
  customUnits: '',
  startsAt: '',
  limit: null,
})

export const dcaCadenceAtom = atom((get) => get(dcaDraftAtom).cadence)
export const dcaIntervalAtom = atom((get) => DCA_CADENCES[get(dcaCadenceAtom)].interval)
export const dcaLimitAtom = atom((get) => get(dcaDraftAtom).limit)
export const dcaScheduleDraftAtom = selectAtom(
  dcaDraftAtom,
  ({ cadence, term, customUnits, startsAt }) => ({ cadence, term, customUnits, startsAt }),
  (a, b) =>
    a.cadence === b.cadence && a.term === b.term && a.customUnits === b.customUnits && a.startsAt === b.startsAt,
)

export const setDcaCadenceAtom = atom(null, (get, set, cadence: DcaCadenceKey) => {
  set(dcaDraftAtom, { ...get(dcaDraftAtom), cadence, term: null, customUnits: '', startsAt: '' })
})

type DurationChange =
  | { term: number | 'custom'; tradeCount: number }
  | { startsAt: string }
  | { expiredStart: string }
  | { customUnits: string }

export const setDcaDurationAtom = atom(null, (get, set, change: DurationChange) => {
  const draft = get(dcaDraftAtom)
  if ('term' in change) {
    set(dcaDraftAtom, {
      ...draft,
      term: change.term,
      startsAt: change.term === 'custom' ? draft.startsAt : '',
      customUnits: String(change.tradeCount * (draft.cadence === 'every2weeks' ? 2 : 1)),
    })
    return
  }
  if ('expiredStart' in change) {
    if (draft.startsAt === change.expiredStart) set(dcaDraftAtom, { ...draft, startsAt: '' })
    return
  }
  set(dcaDraftAtom, { ...draft, ...change })
})

export const setDcaLimitAtom = atom(null, (get, set, limit: DcaDraft['limit']) => {
  set(dcaDraftAtom, { ...get(dcaDraftAtom), limit })
})

export const setDcaWeeklyScheduleAtom = atom(null, (get, set, weeks: number) => {
  const draft = get(dcaDraftAtom)
  const term = !draft.startsAt && DCA_CADENCES.every1week.tradePresets.includes(weeks) ? weeks : 'custom'
  set(dcaDraftAtom, { ...draft, cadence: 'every1week', term, customUnits: String(weeks) })
})

export interface DcaReview {
  schedule: DcaSchedule
  minimumPerTrade: CurrencyAmount<Token>
  order: Omit<TWAPOrder, 'appData'>
  quote: ReceiveAmountInfo
  marketPrice: Fraction
  price: Fraction
  side: 'cap' | 'floor'
  cadence: DcaCadenceKey
  recipient: string
  balance: CurrencyAmount<Token> | undefined
  funded: bigint | undefined
}

export const dcaReviewAtom = atom<{ plan: DcaReview; owner: string } | null>(null)
