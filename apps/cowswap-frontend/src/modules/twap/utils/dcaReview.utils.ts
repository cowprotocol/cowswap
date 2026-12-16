import type { Hex } from 'viem'

import type { SupportedChainId } from '@cowprotocol/cow-sdk'
import { safeFromRawAmount, type CurrencyAmount, type Fraction, type Token } from '@cowprotocol/currency'

import type { ReceiveAmountInfo } from 'modules/trade'

import { buildTwapOrderParamsStruct } from './buildTwapOrderParamsStruct'

import type { DcaCadenceKey, DcaSchedule } from './dcaSchedule.utils'
import type { ConditionalOrderParams, TWAPOrder } from '../types'

export interface DcaReview extends DcaReviewDetails {
  schedule: DcaSchedule
  minimumPerTrade: CurrencyAmount<Token>
  order: Omit<TWAPOrder, 'appData'>
}

interface DcaReviewDetails {
  quote: ReceiveAmountInfo
  marketPrice: Fraction
  price: Fraction
  side: 'cap' | 'floor'
  cadence: DcaCadenceKey
  recipient: string
  balance: CurrencyAmount<Token> | undefined
  funded: bigint | undefined
}

export function buildDcaReview(
  schedule: DcaSchedule,
  minimumPerTrade: CurrencyAmount<Token>,
  receiver: string,
  details: DcaReviewDetails,
): DcaReview | undefined {
  const buyAmount = safeFromRawAmount(
    minimumPerTrade.currency,
    minimumPerTrade.quotient * BigInt(schedule.orderFields.numOfParts),
  )
  if (!buyAmount) return undefined

  return {
    ...details,
    schedule,
    minimumPerTrade,
    order: { ...schedule.orderFields, buyAmount, receiver },
  }
}

export function encodeReviewedDca(
  chainId: SupportedChainId,
  review: DcaReview,
  marker: { salt: Hex; appDataHash: Hex },
): ConditionalOrderParams {
  return buildTwapOrderParamsStruct(chainId, { ...review.order, appData: marker.appDataHash }, marker.salt)
}
