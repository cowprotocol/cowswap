import { keepPreviousData, type QueryKey } from '@tanstack/query-core'

import { atomFamily } from 'jotai-family'
import { type AtomWithQueryOptions, atomWithQuery } from 'jotai-tanstack-query'

import {
  type AssetsPageQuery,
  getAssetsSearchUrl,
  getAssetsUrl,
  getAssetUrl,
  getCandlesUrl,
  getChartUrl,
  getMarketOverviewUrl,
  getNewsUrl,
  getQuotesUrl,
  getStockUrl,
  getTokenStatsUrl,
  getTokenListUrl,
} from './assetsApi'

import type {
  RwaAssetQuotes,
  RwaAssetNews,
  RwaAssetResponse,
  RwaAssetsByTickers,
  RwaAssetsPage,
  RwaAssetsSearchResult,
  RwaAssetStock,
  RwaAssetTokenStats,
  RwaCandleChart,
  RwaChart,
  RwaChartRange,
  RwaMarketKind,
  RwaMarketOverview,
  RwaQuoteSide,
  RwaTokenList,
} from '../model/types'

import { RWA_QUERY_KEY_ROOT, rwaFetcher } from '@/shared/api'

type RwaQueryOptions<T> = AtomWithQueryOptions<T, Error>

const MARKET_REFRESH_INTERVAL_MS = 60_000
const TOKEN_STATS_REFRESH_INTERVAL_MS = 300_000
/** `/api/v1/assets` accepts up to 100 `tickers` and returns up to 100 items */
const MAX_ASSETS_PAGE_TICKERS = 100
/** Same as the `/api/v1/token-list` cache max-age */
const TOKEN_LIST_STALE_TIME_MS = 60 * 60 * 1000
/** Same as the `/api/v1/news` cache max-age */
const NEWS_STALE_TIME_MS = 15 * 60 * 1000

export function assetCandlesQueryOptions(
  ticker: string,
  range: RwaChartRange,
  market: RwaMarketKind,
): RwaQueryOptions<RwaCandleChart> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'candles', ticker, range, market],
    queryFn: () => rwaFetcher<RwaCandleChart>(getCandlesUrl(ticker, range, market)),
    placeholderData: keepPreviousDataOfMarket(market),
    refetchOnWindowFocus: false,
  }
}

export function assetChartQueryOptions(
  ticker: string,
  range: RwaChartRange,
  market: RwaMarketKind,
): RwaQueryOptions<RwaChart> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'chart', ticker, range, market],
    queryFn: () => rwaFetcher<RwaChart>(getChartUrl(ticker, range, market)),
    placeholderData: keepPreviousDataOfMarket(market),
    refetchOnWindowFocus: false,
  }
}

export function assetNewsQueryOptions(ticker: string): RwaQueryOptions<RwaAssetNews> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'news', ticker],
    queryFn: () => rwaFetcher<RwaAssetNews>(getNewsUrl(ticker)),
    staleTime: NEWS_STALE_TIME_MS,
    refetchOnWindowFocus: false,
  }
}

export function assetQueryOptions(ticker: string): RwaQueryOptions<RwaAssetResponse> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'asset', ticker],
    queryFn: () => rwaFetcher<RwaAssetResponse>(getAssetUrl(ticker)),
    refetchInterval: MARKET_REFRESH_INTERVAL_MS,
  }
}

/** `/api/v1/quotes` caches quotes for the same interval */
export function assetQuotesQueryOptions(
  ticker: string,
  chainId: number,
  side: RwaQuoteSide,
): RwaQueryOptions<RwaAssetQuotes> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'quotes', ticker, chainId, side],
    queryFn: () => rwaFetcher<RwaAssetQuotes>(getQuotesUrl(ticker, chainId, side)),
    placeholderData: keepPreviousData,
    refetchInterval: MARKET_REFRESH_INTERVAL_MS,
  }
}

export function assetsByTickersQueryOptions(tickers: string[]): RwaQueryOptions<RwaAssetsByTickers> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'assets-by-tickers', tickers],
    queryFn: () => fetchAssetsByTickers(tickers),
    placeholderData: keepPreviousData,
    enabled: tickers.length > 0,
  }
}

export function assetsPageQueryOptions(query: AssetsPageQuery): RwaQueryOptions<RwaAssetsPage> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'assets', query],
    queryFn: () => rwaFetcher<RwaAssetsPage>(getAssetsUrl(query)),
    placeholderData: keepPreviousData,
    refetchInterval: MARKET_REFRESH_INTERVAL_MS,
  }
}

export function assetsSearchQueryOptions(query: string, limit?: number): RwaQueryOptions<RwaAssetsSearchResult> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'assets-search', query, limit],
    queryFn: () => rwaFetcher<RwaAssetsSearchResult>(getAssetsSearchUrl(query, limit)),
    placeholderData: keepPreviousData,
    enabled: query.length > 0,
  }
}

/** `/api/v1/stock` caches the stock market for the same interval */
export function assetStockQueryOptions(ticker: string): RwaQueryOptions<RwaAssetStock> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'stock', ticker],
    queryFn: () => rwaFetcher<RwaAssetStock>(getStockUrl(ticker)),
    refetchInterval: MARKET_REFRESH_INTERVAL_MS,
  }
}

/** Polled at the cache period of the onchain data, which every network adds a call to */
export function assetTokenStatsQueryOptions(ticker: string): RwaQueryOptions<RwaAssetTokenStats> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'token-stats', ticker],
    queryFn: () => rwaFetcher<RwaAssetTokenStats>(getTokenStatsUrl(ticker)),
    placeholderData: keepPreviousData,
    refetchInterval: TOKEN_STATS_REFRESH_INTERVAL_MS,
  }
}

/** Requests `tickers` in batches that fit a single `/api/v1/assets` page. Degraded when any page is */
export async function fetchAssetsByTickers(tickers: string[]): Promise<RwaAssetsByTickers> {
  const batches: string[][] = []

  for (let index = 0; index < tickers.length; index += MAX_ASSETS_PAGE_TICKERS) {
    batches.push(tickers.slice(index, index + MAX_ASSETS_PAGE_TICKERS))
  }

  const pages = await Promise.all(
    batches.map((batch) =>
      rwaFetcher<RwaAssetsPage>(
        getAssetsUrl({ page: 1, pageSize: MAX_ASSETS_PAGE_TICKERS, sort: 'ticker', order: 'asc', tickers: batch }),
      ),
    ),
  )

  return {
    items: pages.flatMap((page) => page.items),
    degraded: pages.some((page) => page.degraded),
    marketsDegraded: pages.some((page) => page.marketsDegraded),
    tokenMarketsDegraded: pages.some((page) => page.tokenMarketsDegraded),
    marketsRetryAt: latestRetryAt(pages.map((page) => page.marketsRetryAt)),
    tokenMarketsRetryAt: latestRetryAt(pages.map((page) => page.tokenMarketsRetryAt)),
  }
}

/** `/api/v1/market-overview` caches the overview for the same interval */
export function marketOverviewQueryOptions(): RwaQueryOptions<RwaMarketOverview> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'market-overview'],
    queryFn: () => rwaFetcher<RwaMarketOverview>(getMarketOverviewUrl()),
    placeholderData: keepPreviousData,
    refetchInterval: MARKET_REFRESH_INTERVAL_MS,
  }
}

export function tokenListQueryOptions(): RwaQueryOptions<RwaTokenList> {
  return {
    queryKey: [RWA_QUERY_KEY_ROOT, 'token-list'],
    queryFn: () => rwaFetcher<RwaTokenList>(getTokenListUrl()),
    staleTime: TOKEN_LIST_STALE_TIME_MS,
  }
}

export const assetNewsQueryAtomFamily = atomFamily((ticker: string) =>
  atomWithQuery(() => assetNewsQueryOptions(ticker)),
)

export const assetQueryAtomFamily = atomFamily((ticker: string) => atomWithQuery(() => assetQueryOptions(ticker)))

export const assetStockQueryAtomFamily = atomFamily((ticker: string) =>
  atomWithQuery(() => assetStockQueryOptions(ticker)),
)

export const tokenListQueryAtom = atomWithQuery(() => tokenListQueryOptions())

/** Another range of the same market stands in while loading, never the other market's series */
function keepPreviousDataOfMarket<T>(
  market: RwaMarketKind,
): (previousData: T | undefined, previousQuery: { queryKey: QueryKey } | undefined) => T | undefined {
  return (previousData, previousQuery) => (previousQuery?.queryKey.at(-1) === market ? previousData : undefined)
}

function latestRetryAt(retryAts: (string | null | undefined)[]): string | null {
  const timestamps = retryAts.flatMap((retryAt) => {
    const timestamp = retryAt ? Date.parse(retryAt) : Number.NaN

    return Number.isFinite(timestamp) ? [timestamp] : []
  })

  return timestamps.length ? new Date(Math.max(...timestamps)).toISOString() : null
}
