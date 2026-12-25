import { renderHook } from '@testing-library/react'

import { useTradeQuote, type TradeQuoteState } from 'modules/tradeQuote'

import { useIsProtocolFeeQuoteRefreshing } from './useIsProtocolFeeQuoteRefreshing'

jest.mock('modules/tradeQuote', () => ({
  useTradeQuote: jest.fn(),
}))

const mockUseTradeQuote = useTradeQuote as jest.MockedFunction<typeof useTradeQuote>

function quoteWithWaitAndSave(enableWaitForCow: boolean | undefined): TradeQuoteState['quote'] {
  const metadata = enableWaitForCow === undefined ? {} : { enableWaitForCow }

  return {
    quoteResults: { appDataInfo: { doc: { metadata } } },
  } as TradeQuoteState['quote']
}

function tradeQuote(overrides: Partial<TradeQuoteState> = {}): TradeQuoteState {
  return {
    quote: null,
    bridgeQuote: null,
    isBridgeQuote: null,
    fetchParams: null,
    error: null,
    hasParamsChanged: false,
    isLoading: false,
    localQuoteTimestamp: null,
    hasFinalQuote: false,
    isQuoteOutdated: false,
    pendingQuotes: null,
    ...overrides,
  }
}

describe('useIsProtocolFeeQuoteRefreshing', () => {
  it('is refreshing while a quote request is in flight', () => {
    mockUseTradeQuote.mockReturnValue(tradeQuote({ isLoading: true }))

    expect(renderHook(() => useIsProtocolFeeQuoteRefreshing(true, false)).result.current).toBe(true)
  })

  it('is refreshing when the retained quote is still opted in after the waiver drops', () => {
    mockUseTradeQuote.mockReturnValue(tradeQuote({ quote: quoteWithWaitAndSave(true) }))

    expect(renderHook(() => useIsProtocolFeeQuoteRefreshing(true, false)).result.current).toBe(true)
  })

  it('is settled when the quote has no fee and is not opted in', () => {
    mockUseTradeQuote.mockReturnValue(tradeQuote({ quote: quoteWithWaitAndSave(false) }))

    expect(renderHook(() => useIsProtocolFeeQuoteRefreshing(true, false)).result.current).toBe(false)
  })

  it('ignores an opted-in quote when tracking is off', () => {
    mockUseTradeQuote.mockReturnValue(tradeQuote({ quote: quoteWithWaitAndSave(true) }))

    expect(renderHook(() => useIsProtocolFeeQuoteRefreshing(false, false)).result.current).toBe(false)
  })
})
