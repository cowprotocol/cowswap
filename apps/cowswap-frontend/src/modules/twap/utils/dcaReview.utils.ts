import type { Hex } from 'viem'

import type { SupportedChainId } from '@cowprotocol/cow-sdk'
import { safeFromRawAmount, type CurrencyAmount, type Token } from '@cowprotocol/currency'

import { buildTwapOrderParamsStruct } from './buildTwapOrderParamsStruct'

import type { DcaSchedule } from './dcaSchedule.utils'
import type { ConditionalOrderParams, TWAPOrder } from '../types'

export interface DcaReview {
  schedule: DcaSchedule
  minimumPerTrade: CurrencyAmount<Token>
  order: Omit<TWAPOrder, 'appData'>
}

export function buildDcaReview(
  schedule: DcaSchedule,
  minimumPerTrade: CurrencyAmount<Token>,
  receiver: string,
): DcaReview | undefined {
  const buyAmount = safeFromRawAmount(
    minimumPerTrade.currency,
    minimumPerTrade.quotient * BigInt(schedule.orderFields.numOfParts),
  )
  if (!buyAmount) return undefined

  return {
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
