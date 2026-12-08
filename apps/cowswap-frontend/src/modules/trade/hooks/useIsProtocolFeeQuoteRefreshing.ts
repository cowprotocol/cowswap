import { useTradeQuote } from 'modules/tradeQuote'

import { quoteEnablesWaitForCow } from '../utils/protocolFeeBpsCache'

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
