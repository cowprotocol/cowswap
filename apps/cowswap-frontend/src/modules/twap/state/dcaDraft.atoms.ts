import { atom } from 'jotai'

import type { DcaReview } from '../utils/dcaReview.utils'
import type { DcaCadenceKey } from '../utils/dcaSchedule.utils'

export interface DcaDraft {
  cadence: DcaCadenceKey
  term: number | 'custom' | null
  customUnits: string
  startsAt: string
  limit: { pair: string; side: 'cap' | 'floor'; value: string; preset?: number } | null
}

export const dcaDraftAtom = atom<DcaDraft>({
  cadence: 'every1day',
  term: null,
  customUnits: '',
  startsAt: '',
  limit: null,
})

export const dcaReviewAtom = atom<{ plan: DcaReview; owner: string } | null>(null)
