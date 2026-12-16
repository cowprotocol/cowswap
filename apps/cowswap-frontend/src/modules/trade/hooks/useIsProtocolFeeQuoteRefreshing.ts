import { useTradeQuote, type TradeQuoteState } from 'modules/tradeQuote'

interface ProtocolFeeQuoteRefreshingInput {
  isLoading: boolean
  isQuoteOutdated: boolean
  hasPendingQuotes: boolean
  quoteEnablesWaitForCow: boolean
  track: boolean
  protocolFeeWaived: boolean
}

export function isProtocolFeeQuoteRefreshing(input: ProtocolFeeQuoteRefreshingInput): boolean {
  if (input.isLoading || input.isQuoteOutdated || input.hasPendingQuotes) return true

  // The waiver drops before the debounced requote, while this quote is still the opted-in one.
  return input.track && !input.protocolFeeWaived && input.quoteEnablesWaitForCow
}

export function useIsProtocolFeeQuoteRefreshing(track: boolean, protocolFeeWaived: boolean): boolean {
  const { isLoading, isQuoteOutdated, pendingQuotes, quote } = useTradeQuote()

  return isProtocolFeeQuoteRefreshing({
    isLoading,
    isQuoteOutdated,
    hasPendingQuotes: pendingQuotes !== null,
    quoteEnablesWaitForCow: quoteEnablesWaitForCow(quote),
    track,
    protocolFeeWaived,
  })
}

function quoteEnablesWaitForCow(quote: TradeQuoteState['quote']): boolean {
  const metadata = quote?.quoteResults.appDataInfo.doc.metadata

  // `enableWaitForCow` is not in the published app-data schema; the quote document is what echoes it.
  if (!metadata || !('enableWaitForCow' in metadata)) return false

  return (metadata as { enableWaitForCow?: unknown }).enableWaitForCow === true
}
