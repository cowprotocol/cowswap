import { useAtomValue } from 'jotai'

import { OrderKind } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { useIsProtocolFeeQuoteRefreshing } from './useIsProtocolFeeQuoteRefreshing'

import { protocolFeeBpsCacheAtom } from '../state/protocolFeeBpsCacheAtom'
import { ReceiveAmountInfo } from '../types'
import { getProtocolFeeAmountForBps, getProtocolFeeDisplayAmount } from '../utils/getProtocolFeeDisplayAmount'
import { getProtocolFeeBpsCacheKey } from '../utils/protocolFeeBpsCache'

/**
 * The protocol fee amount and rate to render for `receiveAmountInfo`.
 *
 * A positive fee on the quote is returned unchanged. With none, the cached rate for this kind and
 * pair is priced onto these amounts while the fee is waived, and while `track` is set and the quote
 * is still refreshing. Callers that pass both flags false keep the quote's own fee.
 */
export function useDisplayedProtocolFee(
  receiveAmountInfo: ReceiveAmountInfo | null,
  track: boolean,
  protocolFeeWaived: boolean,
): { amount: CurrencyAmount<Currency> | undefined; bps: number | undefined } {
  const quotedAmount = getProtocolFeeDisplayAmount(receiveAmountInfo)
  const quotedBps = receiveAmountInfo?.costs.protocolFee?.bps
  const hasQuotedFee = isPositiveProtocolFee(quotedAmount, quotedBps)
  const isQuoteRefreshing = useIsProtocolFeeQuoteRefreshing(track, protocolFeeWaived)
  const cachedBps = useCachedProtocolFeeBps(receiveAmountInfo)
  const retainCachedRate = protocolFeeWaived || (track && isQuoteRefreshing)

  if (hasQuotedFee || cachedBps === undefined || !retainCachedRate) {
    return { amount: quotedAmount, bps: quotedBps }
  }

  return { amount: getProtocolFeeAmountForBps(receiveAmountInfo, cachedBps), bps: cachedBps }
}

function isPositiveProtocolFee(amount: CurrencyAmount<Currency> | undefined, bps: number | undefined): boolean {
  return !!amount && !!bps && bps > 0 && !amount.equalTo(0)
}

function useCachedProtocolFeeBps(receiveAmountInfo: ReceiveAmountInfo | null): number | undefined {
  const cache = useAtomValue(protocolFeeBpsCacheAtom)

  if (!receiveAmountInfo) return undefined

  const key = getProtocolFeeBpsCacheKey({
    orderKind: receiveAmountInfo.isSell ? OrderKind.SELL : OrderKind.BUY,
    sellCurrency: receiveAmountInfo.beforeAllFees.sellAmount.currency,
    buyCurrency: receiveAmountInfo.beforeAllFees.buyAmount.currency,
  })

  return cache[key]?.protocolFeeBps
}
