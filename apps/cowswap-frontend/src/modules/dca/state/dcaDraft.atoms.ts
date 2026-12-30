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
    marketAtEdit?: Fraction
  } | null
}

const dcaDraftAtom = atom<DcaDraft>({
  cadence: 'every1day',
  term: null,
  customUnits: '',
  startsAt: '',
  limit: null,
})

export const dcaCadenceAtom = atom((get) => get(dcaDraftAtom).cadence)
export const dcaTimeIntervalMsAtom = atom((get) => DCA_CADENCES[get(dcaCadenceAtom)].intervalMs)
export const dcaLimitAtom = atom((get) => get(dcaDraftAtom).limit)
export const dcaScheduleDraftAtom = selectAtom(
  dcaDraftAtom,
  ({ cadence, term, customUnits, startsAt }) => ({ cadence, term, customUnits, startsAt }),
  (a, b) =>
    a.cadence === b.cadence && a.term === b.term && a.customUnits === b.customUnits && a.startsAt === b.startsAt,
)

type DcaDraftEvent =
  | { type: 'cadenceChanged'; cadence: DcaCadenceKey }
  | { type: 'termChanged'; term: number | 'custom'; numOfParts: number }
  | { type: 'startChanged'; startsAt: string }
  | { type: 'startExpired'; startsAt: string }
  | { type: 'lengthChanged'; customUnits: string }
  | { type: 'limitChanged'; limit: DcaDraft['limit'] }
  | { type: 'weeklyScheduleSelected'; weeks: number }

function changeTerm(draft: DcaDraft, term: number | 'custom', numOfParts: number): DcaDraft {
  return {
    ...draft,
    term,
    startsAt: term === 'custom' ? draft.startsAt : '',
    customUnits: String(numOfParts * (draft.cadence === 'every2weeks' ? 2 : 1)),
  }
}

function dcaDraftReducer(draft: DcaDraft, event: DcaDraftEvent): DcaDraft {
  switch (event.type) {
    case 'cadenceChanged':
      return { ...draft, cadence: event.cadence, term: null, customUnits: '', startsAt: '' }
    case 'termChanged':
      return changeTerm(draft, event.term, event.numOfParts)
    case 'startChanged':
      return { ...draft, startsAt: event.startsAt }
    case 'startExpired':
      return draft.startsAt === event.startsAt ? { ...draft, startsAt: '' } : draft
    case 'lengthChanged':
      return { ...draft, customUnits: event.customUnits }
    case 'limitChanged':
      return { ...draft, limit: event.limit }
    case 'weeklyScheduleSelected':
      return selectWeeklySchedule(draft, event.weeks)
  }
}

function selectWeeklySchedule(draft: DcaDraft, weeks: number): DcaDraft {
  const term = !draft.startsAt && DCA_CADENCES.every1week.partPresets.includes(weeks) ? weeks : 'custom'
  return { ...draft, cadence: 'every1week', term, customUnits: String(weeks) }
}

export const dcaDispatchAtom = atom(null, (get, set, event: DcaDraftEvent) => {
  set(dcaDraftAtom, dcaDraftReducer(get(dcaDraftAtom), event))
})

export interface DcaReview {
  schedule: DcaSchedule
  minPartLimit: CurrencyAmount<Token>
  order: Omit<TWAPOrder, 'appData'>
  quote: ReceiveAmountInfo
  marketPrice: Fraction
  price: Fraction
  side: 'cap' | 'floor'
  cadence: DcaCadenceKey
  recipient: string
  balance: CurrencyAmount<Token> | undefined
  fundedParts: bigint | undefined
}

export const dcaReviewAtom = atom<{ plan: DcaReview; owner: string } | null>(null)
