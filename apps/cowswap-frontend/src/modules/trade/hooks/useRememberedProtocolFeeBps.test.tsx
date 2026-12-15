import { createStore, Provider } from 'jotai'
import { ReactNode } from 'react'

import { NATIVE_CURRENCIES, USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { OrderKind, SupportedChainId, type OrderParameters } from '@cowprotocol/cow-sdk'
import { Percent, Token } from '@cowprotocol/currency'

import { act, renderHook } from '@testing-library/react'

import { useTradeQuote, type TradeQuoteState } from 'modules/tradeQuote'

import { useDisplayedProtocolFee } from './useRememberedProtocolFeeBps'

import {
  PROTOCOL_FEE_BPS_CACHE_TTL_MS,
  protocolFeeBpsCacheAtom,
  type ProtocolFeeBpsCacheEntry,
} from '../state/protocolFeeBpsCacheAtom'
import { getReceiveAmountInfo } from '../utils/getReceiveAmountInfo'
import { getProtocolFeeBpsCacheKey } from '../utils/protocolFeeBpsCache'

import type { ReceiveAmountInfo } from '../types'

jest.mock('modules/tradeQuote', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')

  return {
    useTradeQuote: jest.fn(),
    currentTradeQuoteAtom: atom({
      quote: null,
      isLoading: false,
      error: null,
      pendingQuotes: null,
      isQuoteOutdated: false,
    }),
  }
})

const mockUseTradeQuote = useTradeQuote as jest.MockedFunction<typeof useTradeQuote>

const SELL_TOKEN = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000001', 18, 'SELL')
const BUY_TOKEN = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000002', 6, 'BUY')

function cachedRate(protocolFeeBps: number, requestedAt = Date.now()): Record<string, ProtocolFeeBpsCacheEntry> {
  const key = getProtocolFeeBpsCacheKey({
    orderKind: OrderKind.SELL,
    sellCurrency: SELL_TOKEN,
    buyCurrency: BUY_TOKEN,
  })

  return { [key]: { protocolFeeBps, requestedAt } }
}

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

describe('useDisplayedProtocolFee', () => {
  beforeEach(() => {
    mockUseTradeQuote.mockReturnValue(tradeQuote())
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  function renderDisplayed(cache: Record<string, ProtocolFeeBpsCacheEntry> = cachedRate(2)): {
    result: { current: ReturnType<typeof useDisplayedProtocolFee> }
    rerender: (props: { info: ReceiveAmountInfo; waived: boolean; track: boolean }) => void
    store: ReturnType<typeof createStore>
  } {
    const store = createStore()
    store.set(protocolFeeBpsCacheAtom, cache)
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>

    const rendered = renderHook(
      (props: { info: ReceiveAmountInfo; waived: boolean; track: boolean }) =>
        useDisplayedProtocolFee(props.info, props.track, props.waived),
      { wrapper, initialProps: { info: feeQuote(2), waived: false, track: true } },
    )

    return { result: rendered.result, rerender: rendered.rerender, store }
  }

  it('prices a waived native sell from the rate stored for its wrapped token', () => {
    const { result, rerender } = renderDisplayed({
      [getProtocolFeeBpsCacheKey({
        orderKind: OrderKind.SELL,
        sellCurrency: NATIVE_CURRENCIES[SupportedChainId.MAINNET],
        buyCurrency: USDC_MAINNET,
      })]: { protocolFeeBps: 2, requestedAt: Date.now() },
    })

    rerender({
      info: getReceiveAmountInfo({
        orderParams: {
          kind: OrderKind.SELL,
          sellAmount: '1000000000000000000',
          buyAmount: '16000000',
          feeAmount: '0',
        } as OrderParameters,
        inputCurrency: WETH_MAINNET,
        outputCurrency: USDC_MAINNET,
        slippagePercent: new Percent(50, 10_000),
        partnerFeeBps: 0,
        protocolFeeBps: 0,
      }),
      waived: true,
      track: true,
    })

    expect(result.current.bps).toBe(2)
    expect(result.current.amount?.greaterThan(0)).toBe(true)
  })

  it('prices the on quote from the cached rate', () => {
    const { result, rerender } = renderDisplayed()

    rerender({ info: feeQuote(0), waived: true, track: true })

    expect(result.current.bps).toBe(2)
    expect(result.current.amount?.currency).toBe(BUY_TOKEN)
    expect(result.current.amount?.greaterThan(0)).toBe(true)
  })

  it('holds the charged rate only while the quote is refreshing', () => {
    const { result, rerender, store } = renderDisplayed()

    expect(result.current.bps).toBe(2)

    mockUseTradeQuote.mockReturnValue(tradeQuote({ isLoading: true }))
    rerender({ info: feeQuote(0), waived: false, track: true })

    expect(result.current.bps).toBe(2)
    expect(result.current.amount?.greaterThan(0)).toBe(true)

    mockUseTradeQuote.mockReturnValue(tradeQuote())
    rerender({ info: feeQuote(0), waived: false, track: true })

    expect(result.current.bps).toBe(0)

    act(() => {
      store.set(protocolFeeBpsCacheAtom, {})
    })
    mockUseTradeQuote.mockReturnValue(tradeQuote({ isLoading: true }))
    rerender({ info: feeQuote(0), waived: false, track: true })

    expect(result.current.bps).toBe(0)
  })

  it('keeps the quote fee when tracking is off', () => {
    const { result, rerender } = renderDisplayed()

    mockUseTradeQuote.mockReturnValue(tradeQuote({ isLoading: true }))
    rerender({ info: feeQuote(0), waived: false, track: false })

    expect(result.current.bps).toBe(0)
  })

  it('does not price a quote from another pair', () => {
    const other = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000003', 18, 'OTHER')
    const { result, rerender } = renderDisplayed({
      [getProtocolFeeBpsCacheKey({
        orderKind: OrderKind.SELL,
        sellCurrency: other,
        buyCurrency: BUY_TOKEN,
      })]: { protocolFeeBps: 2, requestedAt: Date.now() },
    })

    rerender({ info: feeQuote(0), waived: true, track: true })

    expect(result.current.bps).toBe(0)
  })

  it('stops pricing a rate once the cache expires it', () => {
    jest.useFakeTimers()
    jest.setSystemTime(1_000)
    const { result, rerender, store } = renderDisplayed(cachedRate(2, 1_000))

    act(() => {
      jest.advanceTimersByTime(PROTOCOL_FEE_BPS_CACHE_TTL_MS)
    })
    rerender({ info: feeQuote(0), waived: true, track: true })

    expect(result.current.bps).toBe(0)
    expect(store.get(protocolFeeBpsCacheAtom)).toEqual({})
  })
})
