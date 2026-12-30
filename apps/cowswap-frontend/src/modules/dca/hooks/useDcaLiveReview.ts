import { useAtomValue } from 'jotai'
import { createContext, useContext, useMemo } from 'react'

import type { Fraction } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'

import { advancedOrdersSettingsAtom } from 'modules/advancedOrders'
import { TradeFormValidation, useGetTradeFormValidations } from 'modules/tradeFormValidation'

import { dcaCadenceAtom, type DcaReview } from '../state/dcaDraft.atoms'
import {
  dcaPairAtom,
  dcaPairLimitAtom,
  dcaSellPerTradeAtom,
  dcaFundedTradesAtom,
  dcaBalanceAtom,
  dcaHasOutputAtom,
  dcaRecipientAtom,
  dcaRecipientAddressAtom,
  getTokenAmount,
} from '../state/dcaOrder.atoms'
import { getDcaPriceDetails, type DcaPriceDetails } from '../utils/dcaPriceDetails.utils'
import { isUsdStablecoin } from '../utils/dcaPriceLimit.utils'
import { getDcaDestination, getDcaReview } from '../utils/dcaReview.utils'

import type { DcaQuote } from './useDcaQuote'
import type { DcaTiming } from '../utils/dcaTiming.utils'

type LivePricing = DcaPriceDetails & { usdRate?: Fraction }
interface LiveReview {
  review?: DcaReview
  validation: TradeFormValidation | null
}
export const ReviewContext = createContext<LiveReview | null>(null)
export const PricingContext = createContext<LivePricing | null>(null)

export function useDcaLiveReview(
  timing: DcaTiming,
  { quote, marketRate, hasMatchingQuote, sellUsd, buyUsd }: DcaQuote,
): {
  live: LiveReview
  pricing: LivePricing
} {
  const { account } = useWalletInfo()
  const { showRecipient } = useAtomValue(advancedOrdersSettingsAtom)
  const recipient = useAtomValue(dcaRecipientAtom)
  const resolved = useAtomValue(dcaRecipientAddressAtom)
  const hasOutput = useAtomValue(dcaHasOutputAtom)
  const balance = useAtomValue(dcaBalanceAtom)
  const funded = useAtomValue(dcaFundedTradesAtom)
  const pair = useAtomValue(dcaPairAtom)
  const sell = useAtomValue(dcaSellPerTradeAtom)
  const cadence = useAtomValue(dcaCadenceAtom)
  const limit = useAtomValue(dcaPairLimitAtom)
  const { tradeCount } = timing
  const details = useMemo(
    () => getDcaPriceDetails({ cadence, limit }, { ...pair, tradeCount }, sell, marketRate),
    [cadence, limit, pair, tradeCount, sell, marketRate],
  )
  const isCap = details.side === 'cap'
  const usdRate = isUsdStablecoin(isCap ? pair.sellToken : pair.buyToken) ? undefined : isCap ? sellUsd : buyUsd
  const pricing = useMemo(() => ({ ...details, usdRate }), [details, usdRate])
  const validation = useDcaValidation()
  const target = showRecipient && recipient ? recipient : account
  const live = useMemo(() => {
    const destination = getDcaDestination(target, resolved)
    const review =
      hasOutput && quote && hasMatchingQuote
        ? getDcaReview(timing, details, destination, {
            quote,
            cadence,
            balance: getTokenAmount(pair.sellToken, balance),
            funded,
          })
        : undefined
    return { review, validation }
  }, [
    target,
    resolved,
    hasOutput,
    quote,
    hasMatchingQuote,
    timing,
    details,
    cadence,
    pair,
    balance,
    funded,
    validation,
  ])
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
