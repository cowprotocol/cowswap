import { createStore, Provider } from 'jotai'
import { ReactNode } from 'react'

import { USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { OrderKind, SupportedChainId, type OrderParameters } from '@cowprotocol/cow-sdk'
import { Currency, Percent, Token } from '@cowprotocol/currency'

import { renderHook } from '@testing-library/react'

import { useTradeQuote, type TradeQuoteState } from 'modules/tradeQuote'

import { useDisplayedProtocolFee, useRememberedProtocolFeeBps } from './useRememberedProtocolFeeBps'

import { getReceiveAmountInfo } from '../utils/getReceiveAmountInfo'

import type { ReceiveAmountInfo } from '../types'

jest.mock('modules/tradeQuote', () => ({
  useTradeQuote: jest.fn(),
}))

const mockUseTradeQuote = useTradeQuote as jest.MockedFunction<typeof useTradeQuote>

function renderRemembered(initial: {
  track: boolean
  bps: number | undefined
  hasQuotedFee: boolean
  sellCurrency: Currency | undefined
  buyCurrency: Currency | undefined
}): {
  result: { current: number | undefined }
  rerender: (props: typeof initial) => void
} {
  const store = createStore()
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
  const rendered = renderHook((props: typeof initial) => useRememberedProtocolFeeBps(props), {
    wrapper,
    initialProps: initial,
  })

  return { result: rendered.result, rerender: rendered.rerender }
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

describe('useRememberedProtocolFeeBps', () => {
  const quoted = {
    track: true,
    bps: 2,
    hasQuotedFee: true,
    sellCurrency: WETH_MAINNET,
    buyCurrency: USDC_MAINNET,
  }

  it('keeps the quoted rate after the on-quote drops the fee', () => {
    const { result, rerender } = renderRemembered(quoted)

    expect(result.current).toBe(2)

    rerender({ ...quoted, bps: undefined, hasQuotedFee: false })

    expect(result.current).toBe(2)
  })

  it('ignores a rate from another pair', () => {
    const { result, rerender } = renderRemembered(quoted)

    rerender({ ...quoted, sellCurrency: USDC_MAINNET, buyCurrency: WETH_MAINNET, hasQuotedFee: false, bps: undefined })

    expect(result.current).toBeUndefined()
  })
})

const SELL_TOKEN = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000001', 18, 'SELL')
const BUY_TOKEN = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000002', 6, 'BUY')

function feeQuote(protocolFeeBps: number): ReceiveAmountInfo {
  return getReceiveAmountInfo({
    orderParams: {
      kind: OrderKind.SELL,
      sellAmount: '100000000000000000000',
      buyAmount: '16000000',
      feeAmount: '0',
    } as OrderParameters,
    inputCurrency: SELL_TOKEN,
    outputCurrency: BUY_TOKEN,
    slippagePercent: new Percent(50, 10_000),
    partnerFeeBps: 0,
    protocolFeeBps,
  })
}

describe('useDisplayedProtocolFee', () => {
  beforeEach(() => {
    mockUseTradeQuote.mockReturnValue(tradeQuote())
  })

  function renderDisplayed(): {
    result: { current: ReturnType<typeof useDisplayedProtocolFee> }
    rerender: (props: { info: ReceiveAmountInfo; waived: boolean; track: boolean }) => void
  } {
    const store = createStore()
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>

    return renderHook(
      (props: { info: ReceiveAmountInfo; waived: boolean; track: boolean }) =>
        useDisplayedProtocolFee(props.info, props.track, props.waived),
      { wrapper, initialProps: { info: feeQuote(2), waived: false, track: true } },
    )
  }

  it('holds the charged rate only while the quote is refreshing', () => {
    const { result, rerender } = renderDisplayed()

    expect(result.current.bps).toBe(2)

    mockUseTradeQuote.mockReturnValue(tradeQuote({ isLoading: true }))
    rerender({ info: feeQuote(0), waived: false, track: true })

    expect(result.current.bps).toBe(2)
    expect(result.current.amount?.greaterThan(0)).toBe(true)

    mockUseTradeQuote.mockReturnValue(tradeQuote())
    rerender({ info: feeQuote(0), waived: false, track: true })

    expect(result.current.bps).toBe(0)

    mockUseTradeQuote.mockReturnValue(tradeQuote({ isLoading: true }))
    rerender({ info: feeQuote(0), waived: false, track: true })

    expect(result.current.bps).toBe(0)
  })

  it('keeps a waived rate after a zero-fee quote settles', () => {
    const { result, rerender } = renderDisplayed()

    rerender({ info: feeQuote(0), waived: true, track: true })

    expect(result.current.bps).toBe(2)
    expect(result.current.amount?.greaterThan(0)).toBe(true)
  })

  it('keeps the quote fee when tracking is off', () => {
    const { result, rerender } = renderDisplayed()

    mockUseTradeQuote.mockReturnValue(tradeQuote({ isLoading: true }))
    rerender({ info: feeQuote(0), waived: false, track: false })

    expect(result.current.bps).toBe(0)
  })
})
