import 'server-only'

import { normalizeError } from '@cowprotocol/common-utils/errors'
import type { SupportedChainId } from '@cowprotocol/cow-sdk'

import {
  coingeckoProvider,
  getTokenMarketsRequestUrls,
  type MarketDataProvider,
  RWA_MARKETS_RETRY_KEY,
} from './marketData'
import { ondoStockDataProvider } from './ondoStockData'
import { getTokenQuotes, QUOTE_AMOUNT_USD } from './quotes'
import { loadSharesPerToken, loadTradingPause, type SharesPerTokenLoadResult } from './sharesMultipliers'
import { type StockDataProvider, withStockDataFallback } from './stockData'

import { sumNullable } from '../lib/sumNullable'
import { getTokenKey } from '../lib/tokenKey'
import { filterAssets, filterByMarket, filterByQuery, paginate, searchAssets, sortAssets } from '../model/assetsQuery'
import {
  buildDailySeries,
  buildMarketCapSeries,
  getDailyChange,
  latestUpdatedAt,
  rankMostTraded,
  splitMovers,
  toOverviewItem,
} from '../model/marketOverview'
import { getAllAssets, getAssetByTicker, getAssets } from '../model/registry'

import type {
  RwaAggregateMarket,
  RwaAsset,
  RwaAssetListItem,
  RwaAssetQuotes,
  RwaAssetResponse,
  RwaAssetsFilter,
  RwaAssetStock,
  RwaAssetTokenStats,
  RwaAssetsPage,
  RwaAssetsSearchResult,
  RwaCandleChart,
  RwaChart,
  RwaChartPoint,
  RwaChartRange,
  RwaMarketData,
  RwaMarketOverview,
  RwaMarketOverviewItem,
  RwaQuoteSide,
  RwaSortField,
  RwaSortOrder,
  RwaToken,
  RwaTokenMarketData,
  RwaTokenNetworkStats,
} from '../model/types'

import { getLatestRetryAt, getRetryAt } from '@/shared/api/index.server'

const marketDataProvider: MarketDataProvider = coingeckoProvider
/** FinancialData.net is the planned fallback for assets without an Ondo token */
const stockDataProvider: StockDataProvider = withStockDataFallback([ondoStockDataProvider])

const MARKET_OVERVIEW_LIST_LIMIT = 3

const NO_SHARES_PER_TOKEN: SharesPerTokenLoadResult = { byKey: {}, degraded: false }

let lastRwaMarkets: Map<string, RwaAggregateMarket> | null = null
let lastTokenMarkets: Record<string, RwaTokenMarketData> = {}

export interface ListAssetsParams extends RwaAssetsFilter {
  page: number
  pageSize: number
  sort: RwaSortField
  order: RwaSortOrder
}

interface ListedMarket {
  asset: RwaAsset
  market: RwaAggregateMarket
}

interface RwaMarketsLoadResult {
  /** Keyed by `RwaAsset.coingeckoId` */
  byId: Map<string, RwaAggregateMarket>
  degraded: boolean
}

interface TokenMarketsLoadResult {
  byId: Record<string, RwaTokenMarketData>
  degraded: boolean
}

export async function findAssets(query: string, limit: number): Promise<RwaAssetsSearchResult> {
  const { byId, degraded } = await loadRwaMarkets()
  const items = searchAssets(getAssets(), query)
    .slice(0, limit)
    .map((asset) => ({ ...asset, market: toMarketData(byId.get(asset.coingeckoId)) }))

  return { items, degraded }
}

export async function getAsset(ticker: string): Promise<RwaAssetResponse | null> {
  const asset = getAssetByTicker(ticker)

  if (!asset) return null

  const [{ byId, degraded }, tokenMarkets, sharesPerToken, tradingPause] = await Promise.all([
    loadRwaMarkets(),
    loadTokenMarkets(asset.tokens),
    loadSharesPerToken(asset.tokens),
    loadTradingPause(asset),
  ])

  return {
    ...asset,
    market: toMarketData(byId.get(asset.coingeckoId), tokenMarkets.byId, sharesPerToken.byKey),
    tradingPause,
    degraded: degraded || tokenMarkets.degraded || sharesPerToken.degraded,
  }
}

/** Per share like `getAssetChart` */
export async function getAssetCandles(asset: RwaAsset, range: RwaChartRange): Promise<RwaCandleChart> {
  const rwaCandles = await loadRwaSeries(() => marketDataProvider.getRwaCandles(asset.coingeckoId, range))

  if (rwaCandles.items?.length) return { ticker: asset.ticker, range, candles: rwaCandles.items, degraded: false }

  const [{ items: candles, coinTokens }, { byKey, degraded }] = await Promise.all([
    loadFirstCoinWithData(asset.tokens, (coingeckoId) => marketDataProvider.getCandles(coingeckoId, range)),
    loadSharesPerToken(asset.tokens),
  ])
  const sharesPerToken = getCoinSharesPerToken(coinTokens, byKey)
  const chart = { ticker: asset.ticker, range, degraded: degraded || rwaCandles.failed }

  if (sharesPerToken === null) return { ...chart, candles }

  return {
    ...chart,
    candles: candles.map(({ time, open, high, low, close }) => ({
      time,
      open: open / sharesPerToken,
      high: high / sharesPerToken,
      low: low / sharesPerToken,
      close: close / sharesPerToken,
    })),
  }
}

/**
 * USD per share over every issuer of the asset. Without that chart, of the first coin of the asset with prices:
 * per share, or per token when that coin has no single known multiplier
 */
export async function getAssetChart(asset: RwaAsset, range: RwaChartRange): Promise<RwaChart> {
  const rwaPoints = await loadRwaSeries(() => marketDataProvider.getRwaChart(asset.coingeckoId, range))

  if (rwaPoints.items?.length) return { ticker: asset.ticker, range, points: rwaPoints.items, degraded: false }

  const [{ items: points, coinTokens }, { byKey, degraded }] = await Promise.all([
    loadFirstCoinWithData(asset.tokens, (coingeckoId) => marketDataProvider.getChart(coingeckoId, range)),
    loadSharesPerToken(asset.tokens),
  ])
  const sharesPerToken = getCoinSharesPerToken(coinTokens, byKey)
  const chart = { ticker: asset.ticker, range, degraded: degraded || rwaPoints.failed }

  if (sharesPerToken === null) return { ...chart, points }

  return { ...chart, points: points.map(({ time, value }) => ({ time, value: value / sharesPerToken })) }
}

/** `chainId` must have tokens of the asset */
export async function getAssetQuotes(
  asset: RwaAsset,
  chainId: SupportedChainId,
  side: RwaQuoteSide,
): Promise<RwaAssetQuotes> {
  const addresses = asset.tokens.filter((token) => token.chainId === chainId).map((token) => token.address)
  const { quotes, degraded } = await getTokenQuotes(chainId, side, addresses)

  return { ticker: asset.ticker, chainId, side, amountUsd: QUOTE_AMOUNT_USD, quotes, degraded }
}

/**
 * Degraded with a `null` market when every stock data provider that could cover the asset failed,
 * and with a market when part of it failed
 */
export async function getAssetStock(asset: RwaAsset): Promise<RwaAssetStock> {
  try {
    const result = await stockDataProvider.getMarket(asset)

    return { ticker: asset.ticker, market: result?.market ?? null, degraded: result?.degraded ?? false }
  } catch (err: unknown) {
    const error = normalizeError(err)
    console.error(`[rwa] Failed to load the ${asset.ticker} stock market`, error)

    return { ticker: asset.ticker, market: null, degraded: true }
  }
}

/** Stock candles per share. Empty when no stock data provider covers the asset */
export async function getAssetStockCandles(asset: RwaAsset, range: RwaChartRange): Promise<RwaCandleChart> {
  const candles = await stockDataProvider.getCandles(asset, range)

  return { ticker: asset.ticker, range, candles: candles ?? [], degraded: false }
}

/** Stock price per share. Empty when no stock data provider covers the asset */
export async function getAssetStockChart(asset: RwaAsset, range: RwaChartRange): Promise<RwaChart> {
  const points = await stockDataProvider.getChart(asset, range)

  return { ticker: asset.ticker, range, points: points ?? [], degraded: false }
}

export async function getAssetTokenStats(asset: RwaAsset): Promise<RwaAssetTokenStats> {
  const chainIds = [...new Set(asset.tokens.map((token) => token.chainId))]
  const chains = await Promise.all(
    chainIds.map(async (chainId) => ({ chainId, ...(await loadChainStats(asset, chainId)) })),
  )

  return {
    ticker: asset.ticker,
    tokens: chains.flatMap(({ chainId, tokens }) => tokens.map((stats) => ({ ...stats, chainId }))),
    degraded: chains.some(({ isLoaded }) => !isLoaded),
  }
}

export async function getMarketOverview(): Promise<RwaMarketOverview> {
  const assets = getAssets()
  const { byId, degraded } = await loadRwaMarkets()
  const listed = assets.flatMap((asset): ListedMarket[] => {
    const market = byId.get(asset.coingeckoId)

    return market ? [{ asset, market }] : []
  })
  const markets = listed.map(({ market }) => market)
  const items = listed.map(({ asset, market }) => toOverviewItem(asset, market))
  const marketsByTicker = new Map(listed.map(({ asset, market }) => [asset.ticker, market]))
  // A token that skips hours leaves the sparkline incomplete, while its 1D chart has every trade
  const withDailySeries = (moverItems: RwaMarketOverviewItem[]): Promise<RwaMarketOverviewItem[]> =>
    withSeries(
      moverItems,
      async (asset) => getDailySeries(marketsByTicker.get(asset.ticker)) ?? (await getAssetChart(asset, '1D')).points,
    )
  const { gainers, losers } = splitMovers(items, MARKET_OVERVIEW_LIST_LIMIT)
  const [mostTraded, gainersWithSeries, losersWithSeries] = await Promise.all([
    withSeries(rankMostTraded(items, MARKET_OVERVIEW_LIST_LIMIT), (asset) =>
      marketDataProvider.getHourlyDexVolume(asset.tokens),
    ),
    withDailySeries(gainers),
    withDailySeries(losers),
  ])

  return {
    totals: {
      marketCap: sumNullable(markets.map(({ marketCap }) => marketCap)),
      volume24h: sumNullable(markets.map(({ volume24h }) => volume24h)),
      marketCapSeries: buildMarketCapSeries(markets),
    },
    mostTraded,
    gainers: gainersWithSeries,
    losers: losersWithSeries,
    updatedAt: latestUpdatedAt(markets),
    tradingTime: assets.find((asset) => asset.allowedTradingTime)?.allowedTradingTime ?? null,
    degraded,
  }
}

export async function listAssets({ page, pageSize, sort, order, ...filter }: ListAssetsParams): Promise<RwaAssetsPage> {
  const withTokens = Boolean(filter.tickers?.length)
  // Holdings are looked up by ticker, and include the assets and tokens left out of the listings
  const registry = withTokens ? getAllAssets() : getAssets()
  const filtered = filterAssets(registry, filter)
  const filteredTokens = filtered.flatMap((asset) => asset.tokens)
  const [{ byId, degraded: marketsDegraded }, tokenMarkets, sharesPerToken] = await Promise.all([
    loadRwaMarkets(),
    withTokens ? loadTokenMarkets(filteredTokens) : { byId: {}, degraded: false },
    withTokens ? loadSharesPerToken(filteredTokens) : NO_SHARES_PER_TOKEN,
  ])
  const degraded = marketsDegraded || tokenMarkets.degraded || sharesPerToken.degraded
  const listed = filtered.map((asset): RwaAssetListItem => {
    return {
      ...asset,
      market: toListedMarketData(asset, byId.get(asset.coingeckoId), tokenMarkets.byId, sharesPerToken.byKey),
      series: null,
    }
  })
  const sorted = sortAssets(filterByQuery(filterByMarket(listed, filter), filter.query), sort, order)
  const { items, totalPages } = paginate(sorted, page, pageSize)

  return {
    items: items.map((item) => ({ ...item, series: getDailySeries(byId.get(item.coingeckoId)) })),
    page,
    pageSize,
    total: sorted.length,
    typeTotal: filter.type ? registry.filter((asset) => asset.type === filter.type).length : registry.length,
    totalPages,
    issuers: [...new Set(registry.flatMap((asset) => asset.tokens.map((token) => token.issuer)))].sort(),
    chainIds: [...new Set(registry.flatMap((asset) => asset.tokens.map((token) => token.chainId)))].sort(
      (a, b) => a - b,
    ),
    degraded,
    marketsDegraded,
    tokenMarketsDegraded: tokenMarkets.degraded,
    marketsRetryAt: marketsDegraded ? toRetryAtIso(getRetryAt(RWA_MARKETS_RETRY_KEY)) : null,
    tokenMarketsRetryAt: tokenMarkets.degraded
      ? toRetryAtIso(getLatestRetryAt(getTokenMarketsRequestUrls(filteredTokens)))
      : null,
  }
}

export function resetLastKnownMarkets(): void {
  lastRwaMarkets = null
  lastTokenMarkets = {}
}

/**
 * Shares per token of a charted coin. Its price is shared by every token of that coin, so a multiplier that differs
 * between them, or is unknown for one, leaves the chart per token
 */
function getCoinSharesPerToken(coinTokens: RwaToken[], sharesPerToken: Record<string, number>): number | null {
  const multipliers = new Set(coinTokens.map((token) => sharesPerToken[getTokenKey(token)]))
  const [multiplier] = multipliers

  return multipliers.size === 1 && multiplier !== undefined && multiplier > 0 ? multiplier : null
}

function getDailySeries(market: RwaAggregateMarket | undefined): RwaChartPoint[] | null {
  return market ? buildDailySeries(market) : null
}

async function loadChainStats(
  asset: RwaAsset,
  chainId: number,
): Promise<{ tokens: RwaTokenNetworkStats[]; isLoaded: boolean }> {
  const tokens = asset.tokens.filter((token) => token.chainId === chainId)
  const stats = await loadNetworkStats(chainId, tokens)

  if (stats) return { tokens: stats, isLoaded: true }

  return { tokens: tokens.map(({ address }) => ({ address, dexVolume24h: null })), isLoaded: false }
}

/**
 * Tries the coins of `tokens` in registry order: an issuer's coin can stop getting prices while another issuer's coin
 * of the same asset still trades. `coinTokens` are the tokens of the coin `items` came from
 */
async function loadFirstCoinWithData<T>(
  tokens: RwaToken[],
  load: (coingeckoId: string) => Promise<T[]>,
): Promise<{ items: T[]; coinTokens: RwaToken[] }> {
  const coingeckoIds = [...new Set(tokens.flatMap((token) => (token.coingeckoId ? [token.coingeckoId] : [])))]

  for (const coingeckoId of coingeckoIds) {
    const items = await load(coingeckoId)

    if (items.length) return { items, coinTokens: tokens.filter((token) => token.coingeckoId === coingeckoId) }
  }

  return { items: [], coinTokens: [] }
}

async function loadNetworkStats(chainId: number, tokens: RwaToken[]): Promise<RwaTokenNetworkStats[] | null> {
  try {
    return await marketDataProvider.getNetworkStats(chainId, tokens)
  } catch (err: unknown) {
    const error = normalizeError(err)
    console.error('[rwa] Failed to load network stats', error)

    return null
  }
}

// Always requested in full, so every route hits the same cached upstream requests
async function loadRwaMarkets(): Promise<RwaMarketsLoadResult> {
  try {
    const { byId, stale } = await marketDataProvider.getRwaMarkets(getAllAssets().length)

    lastRwaMarkets = byId

    return { byId, degraded: stale }
  } catch (err: unknown) {
    const error = normalizeError(err)
    console.error('[rwa] Failed to load RWA markets', error)

    if (lastRwaMarkets) return { byId: lastRwaMarkets, degraded: true }

    return { byId: new Map(), degraded: true }
  }
}

/** `failed` when the request threw, so the issuer chart that replaces it is not cached */
async function loadRwaSeries<T>(load: () => Promise<T[] | null>): Promise<{ items: T[] | null; failed: boolean }> {
  try {
    return { items: await load(), failed: false }
  } catch (err: unknown) {
    const error = normalizeError(err)
    console.error('[rwa] Failed to load the RWA chart', error)

    return { items: null, failed: true }
  }
}

async function loadSeries(
  ticker: string,
  load: (asset: RwaAsset) => Promise<RwaChartPoint[] | null>,
): Promise<RwaChartPoint[] | null> {
  const asset = getAssetByTicker(ticker)

  if (!asset) return null

  try {
    const series = await load(asset)

    return series?.length ? series : null
  } catch (err: unknown) {
    const error = normalizeError(err)
    console.error(`[rwa] Failed to load the ${ticker} series`, error)

    return null
  }
}

async function loadTokenMarkets(tokens: RwaToken[]): Promise<TokenMarketsLoadResult> {
  try {
    const { byId, stale } = await marketDataProvider.getTokenMarkets(tokens)

    lastTokenMarkets = { ...lastTokenMarkets, ...byId }

    return { byId, degraded: stale }
  } catch (err: unknown) {
    const error = normalizeError(err)
    console.error('[rwa] Failed to load token markets', error)

    return { byId: pickRequestedTokenMarkets(tokens, lastTokenMarkets), degraded: true }
  }
}

/** Markets for `tokens` only. Tokens without a CoinGecko id, or with no entry in `markets`, are left out */
function pickRequestedTokenMarkets(
  tokens: RwaToken[],
  markets: Record<string, RwaTokenMarketData>,
): Record<string, RwaTokenMarketData> {
  return Object.fromEntries(
    tokens.flatMap(({ coingeckoId }) => {
      const market = coingeckoId ? markets[coingeckoId] : undefined

      return coingeckoId && market ? [[coingeckoId, market] as const] : []
    }),
  )
}

/** Market data with the asset's own token data, kept without the RWA market so holdings can still be valued */
function toListedMarketData(
  asset: RwaAsset,
  market: RwaAggregateMarket | undefined,
  tokenMarkets: Record<string, RwaTokenMarketData>,
  sharesPerTokenByKey: Record<string, number>,
): RwaMarketData | null {
  const tokens = Object.fromEntries(
    asset.tokens.flatMap(({ coingeckoId }) => {
      const tokenMarket = coingeckoId ? tokenMarkets[coingeckoId] : undefined

      return coingeckoId && tokenMarket ? [[coingeckoId, tokenMarket] as const] : []
    }),
  )
  const sharesPerToken = Object.fromEntries(
    asset.tokens.flatMap((token) => {
      const multiplier = sharesPerTokenByKey[getTokenKey(token)]

      return multiplier === undefined ? [] : [[getTokenKey(token), multiplier] as const]
    }),
  )

  if (market) return toMarketData(market, tokens, sharesPerToken)
  if (!Object.keys(tokens).length && !Object.keys(sharesPerToken).length) return null

  return {
    price: null,
    change24h: null,
    dayLow: null,
    dayHigh: null,
    marketCap: null,
    volume24h: null,
    updatedAt: null,
    tokens,
    sharesPerToken,
  }
}

function toMarketData(
  market: RwaAggregateMarket | undefined,
  tokens: Record<string, RwaTokenMarketData> = {},
  sharesPerToken: Record<string, number> = {},
): RwaMarketData | null {
  if (!market) return null

  return {
    price: market.price,
    change24h: getDailyChange(market),
    dayLow: market.dayLow,
    dayHigh: market.dayHigh,
    marketCap: market.marketCap,
    volume24h: market.volume24h,
    updatedAt: market.updatedAt,
    tokens,
    sharesPerToken,
  }
}

function toRetryAtIso(retryAt: number | null): string | null {
  return retryAt === null ? null : new Date(retryAt).toISOString()
}

async function withSeries(
  items: RwaMarketOverviewItem[],
  load: (asset: RwaAsset) => Promise<RwaChartPoint[] | null>,
): Promise<RwaMarketOverviewItem[]> {
  return Promise.all(items.map(async (item) => ({ ...item, series: await loadSeries(item.ticker, load) })))
}
