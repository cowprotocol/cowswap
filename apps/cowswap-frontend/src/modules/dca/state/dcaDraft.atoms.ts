import { atom } from 'jotai'

import type { CurrencyAmount, Fraction, Token } from '@cowprotocol/currency'

import type { ReceiveAmountInfo } from 'modules/trade'
import type { TWAPOrder } from 'modules/twap'

import type { DcaCadenceKey, DcaSchedule } from '../utils/dcaSchedule.utils'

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
