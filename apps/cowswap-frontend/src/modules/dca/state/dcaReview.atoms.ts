import { atom } from 'jotai'

import type { CurrencyAmount, Fraction, Token } from '@cowprotocol/currency'

import type { TwapOrderReview } from 'modules/twap'

import type { DcaPriceProtectionKind } from '../dcaPrice.types'
import type { DcaCadenceKey, DcaSchedule } from '../utils/dcaSchedule.utils'

export interface DcaReview extends TwapOrderReview {
  schedule: DcaSchedule
  marketPrice: Fraction
  worstAcceptedPrice: Fraction
  priceProtectionKind: DcaPriceProtectionKind
  cadence: DcaCadenceKey
  balance: CurrencyAmount<Token> | undefined
  fundedParts: bigint | undefined
}

interface DcaReviewSnapshot {
  review: DcaReview
  owner: string
}

export const dcaReviewSnapshotAtom = atom<DcaReviewSnapshot | null>(null)
