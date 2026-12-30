import { useAtomValue } from 'jotai'
import { createContext, useContext, useMemo } from 'react'

import type { Fraction } from '@cowprotocol/currency'

import { TradeFormValidation, useGetTradeFormValidations } from 'modules/tradeFormValidation'

import {
  dcaPricingInputsAtom,
  dcaFundedPartsAtom,
  dcaTokenBalanceAtom,
  dcaHasOutputAtom,
  dcaDestinationAtom,
} from '../state/dcaOrder.atoms'
import { getDcaPriceDetails, type DcaPriceDetails } from '../utils/dcaPriceDetails.utils'
import { isUsdStablecoin } from '../utils/dcaPriceProtection.utils'
import { getDcaReview } from '../utils/dcaReview.utils'

import type { DcaQuote } from './useDcaQuote'
import type { DcaReview } from '../state/dcaReview.atoms'
import type { DcaTiming } from '../utils/dcaTiming.utils'

type LivePricing = DcaPriceDetails & { quoteTokenUsdPrice?: Fraction }
interface LiveReview {
  review: DcaReview | undefined
  validation: TradeFormValidation | null
}
export const ReviewContext = createContext<LiveReview | null>(null)
export const PricingContext = createContext<LivePricing | null>(null)

export function useDcaLiveReview(
  timing: DcaTiming,
  { quote, buyPerSell, hasMatchingQuote, sellTokenUsdPrice, buyTokenUsdPrice }: DcaQuote,
): {
  live: LiveReview
  pricing: LivePricing
} {
  const destination = useAtomValue(dcaDestinationAtom)
  const hasOutput = useAtomValue(dcaHasOutputAtom)
  const balance = useAtomValue(dcaTokenBalanceAtom)
  const fundedParts = useAtomValue(dcaFundedPartsAtom)
  const { pair, sell, cadence, limit } = useAtomValue(dcaPricingInputsAtom)
  const { numOfParts } = timing
  const details = useMemo(
    () => getDcaPriceDetails({ cadence, limit }, { ...pair, numOfParts }, sell, buyPerSell),
    [cadence, limit, pair, numOfParts, sell, buyPerSell],
  )
  const isCap = details.priceProtectionKind === 'cap'
  const quoteTokenUsdPrice = isUsdStablecoin(isCap ? pair.sellToken : pair.buyToken)
    ? undefined
    : isCap
      ? sellTokenUsdPrice
      : buyTokenUsdPrice
  const pricing = useMemo(() => ({ ...details, quoteTokenUsdPrice }), [details, quoteTokenUsdPrice])
  const validation = useDcaValidation()
  const live = useMemo(() => {
    const review =
      hasOutput && quote && hasMatchingQuote
        ? getDcaReview(timing, details, destination, {
            quote,
            cadence,
            balance,
            fundedParts,
          })
        : undefined
    return { review, validation }
  }, [destination, hasOutput, quote, hasMatchingQuote, timing, details, cadence, balance, fundedParts, validation])
  return { live, pricing }
}

export function useLivePricing(): LivePricing {
  const pricing = useContext(PricingContext)
  if (!pricing) throw new Error('DcaReviewProvider is missing')
  return pricing
}

export function useLiveReview(): LiveReview {
  const review = useContext(ReviewContext)
  if (!review) throw new Error('DcaReviewProvider is missing')
  return review
}

function useDcaValidation(): TradeFormValidation | null {
  const validations = useGetTradeFormValidations()
  return (
    validations?.find(
      (value) =>
        value !== TradeFormValidation.BalanceInsufficient &&
        value !== TradeFormValidation.ApproveRequired &&
        value !== TradeFormValidation.ApproveAndSwapInBundle,
    ) ?? null
  )
}
