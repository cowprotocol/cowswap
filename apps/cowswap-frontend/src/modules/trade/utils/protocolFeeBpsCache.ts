import { getWrappedToken } from '@cowprotocol/common-utils'
import { getAddressKey, OrderKind } from '@cowprotocol/cow-sdk'
import { Currency } from '@cowprotocol/currency'

import { isQuoteForCurrencies, type TradeQuoteState } from 'modules/tradeQuote'

import { PROTOCOL_FEE_BPS_CACHE_TTL_MS, type ProtocolFeeBpsCacheEntry } from '../state/protocolFeeBpsCacheAtom'

export interface ProtocolFeeBpsCacheKeyInput {
  orderKind: OrderKind
  sellCurrency: Currency
  buyCurrency: Currency
}

export interface ProtocolFeeBpsCacheTrade {
  orderKind: OrderKind
  inputCurrency: Currency | null
  outputCurrency: Currency | null
}

export function freshProtocolFeeBps(entry: ProtocolFeeBpsCacheEntry | undefined, now: number): number | undefined {
  if (!entry || now - entry.requestedAt >= PROTOCOL_FEE_BPS_CACHE_TTL_MS) return undefined

  return entry.protocolFeeBps
}

export function getProtocolFeeBpsCacheKey({
  orderKind,
  sellCurrency,
  buyCurrency,
}: ProtocolFeeBpsCacheKeyInput): string {
  // A native asset is quoted as its wrapped token, so both addresses share one rate.
  const sell = getWrappedToken(sellCurrency)
  const buy = getWrappedToken(buyCurrency)

  return [orderKind, sell.chainId, getAddressKey(sell.address), buy.chainId, getAddressKey(buy.address)].join('-')
}

export function nextProtocolFeeBpsCache(
  current: Record<string, ProtocolFeeBpsCacheEntry>,
  quoteState: TradeQuoteState,
  trade: ProtocolFeeBpsCacheTrade | null,
  requestedAt: number,
): Record<string, ProtocolFeeBpsCacheEntry> {
  const quote = settledMarketQuote(quoteState, trade)

  if (!quote || quoteEnablesWaitForCow(quote) || !hasCurrencies(trade)) return current

  const key = getProtocolFeeBpsCacheKey({
    orderKind: trade.orderKind,
    sellCurrency: trade.inputCurrency,
    buyCurrency: trade.outputCurrency,
  })
  const protocolFeeBps = readQuotedProtocolFeeBps(quote)

  if (protocolFeeBps === undefined) return withoutCacheKey(current, key)

  return rememberProtocolFeeBps(current, key, protocolFeeBps, requestedAt)
}

export function parseProtocolFeeBps(raw: unknown): number | undefined {
  if (typeof raw !== 'string' && typeof raw !== 'number') return undefined

  const protocolFeeBps = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(protocolFeeBps) || protocolFeeBps <= 0) return undefined

  return protocolFeeBps
}

export function rememberProtocolFeeBps(
  current: Record<string, ProtocolFeeBpsCacheEntry>,
  key: string,
  protocolFeeBps: number,
  requestedAt: number,
): Record<string, ProtocolFeeBpsCacheEntry> {
  const existing = current[key]
  if (existing?.protocolFeeBps === protocolFeeBps && freshProtocolFeeBps(existing, requestedAt) !== undefined) {
    return current
  }

  return { ...current, [key]: { protocolFeeBps, requestedAt } }
}

export function shouldFetchWaitAndSaveProtocolFeeBps(input: {
  isEnabled: boolean
  isAvailable: boolean
  canQuote: boolean
  key: string | undefined
  cache: Record<string, ProtocolFeeBpsCacheEntry>
  attempts: Record<string, { requestedAt: number }>
  hasQuoteParams: boolean
  now: number
}): boolean {
  if (!input.isEnabled || !input.isAvailable || !input.canQuote || !input.key || !input.hasQuoteParams) return false
  if (freshProtocolFeeBps(input.cache[input.key], input.now) !== undefined) return false
  if (freshAttempt(input.attempts[input.key], input.now)) return false

  return true
}

function freshAttempt(entry: { requestedAt: number } | undefined, now: number): boolean {
  return entry !== undefined && now - entry.requestedAt < PROTOCOL_FEE_BPS_CACHE_TTL_MS
}

function hasCurrencies(
  trade: ProtocolFeeBpsCacheTrade | null,
): trade is ProtocolFeeBpsCacheTrade & { inputCurrency: Currency; outputCurrency: Currency } {
  return !!trade?.inputCurrency && !!trade.outputCurrency
}

function isMarketQuote(quote: NonNullable<TradeQuoteState['quote']>): boolean {
  return quote.quoteResults.appDataInfo.doc.metadata.orderClass?.orderClass === 'market'
}

function isSettledQuote(quoteState: TradeQuoteState): boolean {
  return !quoteState.error && !quoteState.isLoading && !quoteState.isQuoteOutdated && quoteState.pendingQuotes === null
}

function protocolFeeBpsField(quoteResponse: object): unknown {
  if (!('protocolFeeBps' in quoteResponse)) return undefined

  return quoteResponse.protocolFeeBps
}

function quoteEnablesWaitForCow(quote: NonNullable<TradeQuoteState['quote']>): boolean {
  const metadata = quote.quoteResults.appDataInfo.doc.metadata

  if (!('enableWaitForCow' in metadata)) return false

  return (metadata as { enableWaitForCow?: unknown }).enableWaitForCow === true
}

function quoteMatchesTradeChains(
  quoteState: TradeQuoteState,
  trade: ProtocolFeeBpsCacheTrade & { inputCurrency: Currency; outputCurrency: Currency },
): boolean {
  const bridgeParams = quoteState.bridgeQuote?.tradeParameters
  if (bridgeParams) {
    return (
      bridgeParams.sellTokenChainId === trade.inputCurrency.chainId &&
      bridgeParams.buyTokenChainId === trade.outputCurrency.chainId
    )
  }

  // Same-chain EVM quotes carry the settlement chain on EIP-712 domain. Solana stubs orderTypedData as {}.
  const quoteChainId = quoteState.quote?.quoteResults.orderTypedData.domain?.chainId
  if (typeof quoteChainId !== 'number') return true

  return quoteChainId === trade.inputCurrency.chainId && quoteChainId === trade.outputCurrency.chainId
}

function readQuotedProtocolFeeBps(quote: NonNullable<TradeQuoteState['quote']>): number | undefined {
  return parseProtocolFeeBps(protocolFeeBpsField(quote.quoteResults.quoteResponse))
}

function settledMarketQuote(
  quoteState: TradeQuoteState,
  trade: ProtocolFeeBpsCacheTrade | null,
): NonNullable<TradeQuoteState['quote']> | undefined {
  if (!hasCurrencies(trade) || !isSettledQuote(quoteState)) return undefined

  const quote = quoteState.quote
  if (!quote || quote.quoteResults.tradeParameters.kind !== trade.orderKind || !isMarketQuote(quote)) return undefined
  if (!isQuoteForCurrencies(quoteState, trade.inputCurrency, trade.outputCurrency)) return undefined
  if (!quoteMatchesTradeChains(quoteState, trade)) return undefined

  return quote
}

function withoutCacheKey(
  current: Record<string, ProtocolFeeBpsCacheEntry>,
  key: string,
): Record<string, ProtocolFeeBpsCacheEntry> {
  if (!(key in current)) return current

  const next = { ...current }
  delete next[key]
  return next
}
