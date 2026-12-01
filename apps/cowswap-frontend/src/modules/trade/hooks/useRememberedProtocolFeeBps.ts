import { useAtom } from 'jotai'
import { useEffect } from 'react'

import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { useIsProtocolFeeQuoteRefreshing } from './useIsProtocolFeeQuoteRefreshing'

import { rememberedProtocolFeeBpsAtom, type RememberedProtocolFeeBps } from '../state/rememberedProtocolFeeBpsAtom'
import { ReceiveAmountInfo } from '../types'
import { getProtocolFeeAmountForBps, getProtocolFeeDisplayAmount } from '../utils/getProtocolFeeDisplayAmount'

/**
 * The protocol fee amount and rate to render for `receiveAmountInfo`.
 *
 * A positive fee on the quote is returned unchanged. With none, the last positive rate for this pair is used
 * while the fee is waived, and while `track` is set and the quote is still refreshing, so the row does not
 * flash free. A settled quote with no fee is shown with no charge and that remembered rate is cleared.
 * Callers that pass both flags false keep the quote's own fee.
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
  const sellCurrency = receiveAmountInfo?.beforeAllFees.sellAmount.currency
  const buyCurrency = receiveAmountInfo?.beforeAllFees.buyAmount.currency
  const retainRememberedRate = shouldRetainRememberedRate(protocolFeeWaived, track, isQuoteRefreshing)
  const clearSettled = shouldClearRememberedRate(track, protocolFeeWaived, isQuoteRefreshing, hasQuotedFee)
  const rememberedBps = useRememberedProtocolFeeBps({
    track,
    bps: quotedBps,
    hasQuotedFee,
    sellCurrency,
    buyCurrency,
    clearSettled,
  })
  const usesQuotedFee = shouldUseQuotedFee(hasQuotedFee, rememberedBps, retainRememberedRate)

  if (usesQuotedFee || rememberedBps === undefined) {
    return { amount: quotedAmount, bps: quotedBps }
  }

  return { amount: getProtocolFeeAmountForBps(receiveAmountInfo, rememberedBps), bps: rememberedBps }
}

export function useRememberedProtocolFeeBps(params: {
  track: boolean
  bps: number | undefined
  hasQuotedFee: boolean
  sellCurrency: Currency | undefined
  buyCurrency: Currency | undefined
  /** Drop the pair's remembered rate once a tracked quote has settled without a fee. */
  clearSettled?: boolean
}): number | undefined {
  const { track, bps, hasQuotedFee, sellCurrency, buyCurrency, clearSettled = false } = params
  const [remembered, setRemembered] = useAtom(rememberedProtocolFeeBpsAtom)

  useEffect(() => {
    if (!track || !hasQuotedFee || bps === undefined || bps <= 0 || !sellCurrency || !buyCurrency) return

    setRemembered((current) => {
      if (
        current &&
        current.bps === bps &&
        current.sellCurrency.equals(sellCurrency) &&
        current.buyCurrency.equals(buyCurrency)
      ) {
        return current
      }

      return { bps, sellCurrency, buyCurrency }
    })
  }, [track, hasQuotedFee, bps, sellCurrency, buyCurrency, setRemembered])

  useEffect(() => {
    if (!clearSettled) return

    setRemembered((current) => (rememberedMatchesPair(current, sellCurrency, buyCurrency) ? null : current))
  }, [clearSettled, sellCurrency, buyCurrency, setRemembered])

  if (!rememberedMatchesPair(remembered, sellCurrency, buyCurrency)) return undefined

  return remembered.bps
}

function isPositiveProtocolFee(amount: CurrencyAmount<Currency> | undefined, bps: number | undefined): boolean {
  return !!amount && !!bps && bps > 0 && !amount.equalTo(0)
}

function rememberedMatchesPair(
  remembered: RememberedProtocolFeeBps | null,
  sellCurrency: Currency | undefined,
  buyCurrency: Currency | undefined,
): remembered is RememberedProtocolFeeBps {
  if (!remembered || !sellCurrency || !buyCurrency) return false

  return remembered.sellCurrency.equals(sellCurrency) && remembered.buyCurrency.equals(buyCurrency)
}

function shouldClearRememberedRate(
  track: boolean,
  protocolFeeWaived: boolean,
  isQuoteRefreshing: boolean,
  hasQuotedFee: boolean,
): boolean {
  return track && !protocolFeeWaived && !isQuoteRefreshing && !hasQuotedFee
}

function shouldRetainRememberedRate(protocolFeeWaived: boolean, track: boolean, isQuoteRefreshing: boolean): boolean {
  return protocolFeeWaived || (track && isQuoteRefreshing)
}

function shouldUseQuotedFee(
  hasQuotedFee: boolean,
  rememberedBps: number | undefined,
  retainRememberedRate: boolean,
): boolean {
  return hasQuotedFee || rememberedBps === undefined || !retainRememberedRate
}
