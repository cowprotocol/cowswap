import { NATIVE_CURRENCIES, USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { getCurrencyAddress } from '@cowprotocol/common-utils'
import { OrderKind, SupportedChainId } from '@cowprotocol/cow-sdk'
import { Token } from '@cowprotocol/currency'

import type { TradeQuoteState } from 'modules/tradeQuote'

import { QuoteApiError, QuoteApiErrorCodes } from 'api/cowProtocol/errors/QuoteError'

import {
  freshProtocolFeeBps,
  getProtocolFeeBpsCacheKey,
  nextProtocolFeeBpsCache,
  shouldFetchWaitAndSaveProtocolFeeBps,
  type ProtocolFeeBpsCacheTrade,
} from './protocolFeeBpsCache'

import { PROTOCOL_FEE_BPS_CACHE_TTL_MS } from '../state/protocolFeeBpsCacheAtom'

const trade: ProtocolFeeBpsCacheTrade = {
  orderKind: OrderKind.SELL,
  inputCurrency: WETH_MAINNET,
  outputCurrency: USDC_MAINNET,
}

function quoteState(params: {
  enableWaitForCow?: boolean
  protocolFeeBps?: string
  buyAmount?: string
  kind?: OrderKind
  sellToken?: string
  buyToken?: string
  quoteChainId?: number
  orderClass?: string
  isLoading?: boolean
  error?: TradeQuoteState['error']
}): TradeQuoteState {
  const metadata = {
    orderClass: { orderClass: params.orderClass ?? 'market' },
    ...(params.enableWaitForCow === undefined ? {} : { enableWaitForCow: params.enableWaitForCow }),
  }

  return {
    quote: {
      quoteResults: {
        appDataInfo: { doc: { metadata } },
        quoteResponse: {
          protocolFeeBps: params.protocolFeeBps,
          quote: {
            sellToken: params.sellToken ?? getCurrencyAddress(WETH_MAINNET),
            buyToken: params.buyToken ?? getCurrencyAddress(USDC_MAINNET),
            buyAmount: params.buyAmount ?? '999',
          },
        },
        tradeParameters: { kind: params.kind ?? OrderKind.SELL },
        orderTypedData: { domain: { chainId: params.quoteChainId ?? WETH_MAINNET.chainId } },
      },
    } as TradeQuoteState['quote'],
    bridgeQuote: null,
    isBridgeQuote: null,
    fetchParams: null,
    error: params.error ?? null,
    hasParamsChanged: false,
    isLoading: params.isLoading ?? false,
    localQuoteTimestamp: null,
    hasFinalQuote: true,
    isQuoteOutdated: false,
    pendingQuotes: null,
  }
}

describe('protocolFeeBpsCache', () => {
  const key = getProtocolFeeBpsCacheKey({
    orderKind: OrderKind.SELL,
    sellCurrency: WETH_MAINNET,
    buyCurrency: USDC_MAINNET,
  })

  it('stores the off quote rate and ignores its amounts', () => {
    const next = nextProtocolFeeBpsCache({}, quoteState({ protocolFeeBps: '2', buyAmount: '12345' }), trade, 50)

    expect(next[key]).toEqual({ protocolFeeBps: 2, requestedAt: 50 })
    expect(JSON.stringify(next)).not.toContain('12345')
  })

  it('shares a rate between a native asset and its wrapped token', () => {
    const nativeKey = getProtocolFeeBpsCacheKey({
      orderKind: OrderKind.SELL,
      sellCurrency: NATIVE_CURRENCIES[SupportedChainId.MAINNET],
      buyCurrency: USDC_MAINNET,
    })

    expect(nativeKey).toBe(key)
  })

  it('keeps sell and buy rates for the same tokens apart', () => {
    const sellKey = key
    const buyKey = getProtocolFeeBpsCacheKey({
      orderKind: OrderKind.BUY,
      sellCurrency: WETH_MAINNET,
      buyCurrency: USDC_MAINNET,
    })

    expect(sellKey).not.toBe(buyKey)
  })

  it('keeps the same token addresses on different chains apart', () => {
    const gnosisUsdc = new Token(100, USDC_MAINNET.address, USDC_MAINNET.decimals, 'USDC')
    const mainnetKey = key
    const gnosisKey = getProtocolFeeBpsCacheKey({
      orderKind: OrderKind.SELL,
      sellCurrency: WETH_MAINNET,
      buyCurrency: gnosisUsdc,
    })

    expect(mainnetKey).not.toBe(gnosisKey)
  })

  it('rejects a settled quote whose EIP-712 domain chain does not match the trade', () => {
    const gnosisWeth = new Token(100, WETH_MAINNET.address, WETH_MAINNET.decimals, 'WETH')
    const gnosisUsdc = new Token(100, USDC_MAINNET.address, USDC_MAINNET.decimals, 'USDC')
    const gnosisTrade: ProtocolFeeBpsCacheTrade = {
      orderKind: OrderKind.SELL,
      inputCurrency: gnosisWeth,
      outputCurrency: gnosisUsdc,
    }

    const mismatchedQuote = quoteState({
      protocolFeeBps: '2',
      sellToken: getCurrencyAddress(gnosisWeth),
      buyToken: getCurrencyAddress(gnosisUsdc),
      quoteChainId: WETH_MAINNET.chainId,
    })

    expect(nextProtocolFeeBpsCache({}, mismatchedQuote, gnosisTrade, 50)).toEqual({})
  })

  it('does not store an on quote or a quote with no rate', () => {
    expect(nextProtocolFeeBpsCache({}, quoteState({ enableWaitForCow: true, protocolFeeBps: '2' }), trade, 50)).toEqual(
      {},
    )
    expect(nextProtocolFeeBpsCache({}, quoteState({}), trade, 50)).toEqual({})
  })

  it('drops a stored rate when the off quote settles without one', () => {
    const current = { [key]: { protocolFeeBps: 2, requestedAt: 50 } }

    expect(nextProtocolFeeBpsCache(current, quoteState({ isLoading: true }), trade, 80)).toBe(current)
    expect(nextProtocolFeeBpsCache(current, quoteState({}), trade, 80)).toEqual({})
  })

  it('fetches a missing or expired rate once and skips a fresh cache hit', () => {
    const now = 1_000_000

    expect(
      shouldFetchWaitAndSaveProtocolFeeBps({
        isEnabled: true,
        isAvailable: true,
        canQuote: true,
        key,
        cache: {},
        attempts: {},
        hasQuoteParams: true,
        now,
      }),
    ).toBe(true)

    expect(
      shouldFetchWaitAndSaveProtocolFeeBps({
        isEnabled: true,
        isAvailable: true,
        canQuote: true,
        key,
        cache: { [key]: { protocolFeeBps: 2, requestedAt: now } },
        attempts: {},
        hasQuoteParams: true,
        now,
      }),
    ).toBe(false)

    expect(
      shouldFetchWaitAndSaveProtocolFeeBps({
        isEnabled: true,
        isAvailable: true,
        canQuote: true,
        key,
        cache: { [key]: { protocolFeeBps: 2, requestedAt: now - PROTOCOL_FEE_BPS_CACHE_TTL_MS } },
        attempts: {},
        hasQuoteParams: true,
        now,
      }),
    ).toBe(true)

    expect(
      shouldFetchWaitAndSaveProtocolFeeBps({
        isEnabled: true,
        isAvailable: true,
        canQuote: true,
        key,
        cache: {},
        attempts: { [key]: { requestedAt: now } },
        hasQuoteParams: true,
        now,
      }),
    ).toBe(false)
  })

  it('does not fetch when Wait & Save is enabled but unavailable', () => {
    expect(
      shouldFetchWaitAndSaveProtocolFeeBps({
        isEnabled: true,
        isAvailable: false,
        canQuote: true,
        key,
        cache: {},
        attempts: {},
        hasQuoteParams: true,
        now: 1_000_000,
      }),
    ).toBe(false)
  })

  it('blocks a fresh no-rate attempt and allows fetch after the attempt expires', () => {
    const now = 1_000_000

    expect(
      shouldFetchWaitAndSaveProtocolFeeBps({
        isEnabled: true,
        isAvailable: true,
        canQuote: true,
        key,
        cache: {},
        attempts: { [key]: { requestedAt: now } },
        hasQuoteParams: true,
        now,
      }),
    ).toBe(false)

    expect(
      shouldFetchWaitAndSaveProtocolFeeBps({
        isEnabled: true,
        isAvailable: true,
        canQuote: true,
        key,
        cache: {},
        attempts: { [key]: { requestedAt: now - PROTOCOL_FEE_BPS_CACHE_TTL_MS } },
        hasQuoteParams: true,
        now,
      }),
    ).toBe(true)
  })

  it('treats a rate as fresh until the ttl', () => {
    const now = 1_000_000
    const fresh = { protocolFeeBps: 2, requestedAt: now }
    const expired = { protocolFeeBps: 3, requestedAt: now - PROTOCOL_FEE_BPS_CACHE_TTL_MS }

    expect(freshProtocolFeeBps(expired, now)).toBeUndefined()
    expect(freshProtocolFeeBps(fresh, now)).toBe(2)
  })

  it('refreshes the timestamp when the same rate is seen again after it expired', () => {
    const now = 1_000_000
    const current = { [key]: { protocolFeeBps: 2, requestedAt: now - PROTOCOL_FEE_BPS_CACHE_TTL_MS } }

    expect(nextProtocolFeeBpsCache(current, quoteState({ protocolFeeBps: '2' }), trade, now)[key]).toEqual({
      protocolFeeBps: 2,
      requestedAt: now,
    })
  })

  it('does not restamp a cached rate when the settled quote carries an error', () => {
    const now = 1_000_000
    const current = { [key]: { protocolFeeBps: 2, requestedAt: now - PROTOCOL_FEE_BPS_CACHE_TTL_MS } }
    const failedRefresh = quoteState({
      protocolFeeBps: '2',
      error: new QuoteApiError({
        errorType: QuoteApiErrorCodes.NoLiquidity,
        description: 'no liquidity',
      }),
    })

    expect(nextProtocolFeeBpsCache(current, failedRefresh, trade, now)).toBe(current)
    expect(nextProtocolFeeBpsCache(current, quoteState({ protocolFeeBps: '2' }), trade, now)[key]?.requestedAt).toBe(
      now,
    )
  })
})
