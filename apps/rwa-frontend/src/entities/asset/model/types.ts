import type { DegradableResponse } from '@/shared/api'

export interface RwaAsset {
  ticker: string
  /** CoinGecko RWA id, e.g. `apple`: the key of the `/rwas/markets` data */
  coingeckoId: string
  title: string
  /** CoinGecko RWA image, `https` */
  logoUrl?: string
  type: RwaAssetType
  /** 0..10, higher goes first in the default sorting */
  priority: number
  allowedTradingTime?: RwaTradingTime
  /** Official issuer press releases, hand-edited */
  newsFeed?: RwaNewsFeed
  /** The company or fund behind the asset, hand-edited */
  profile?: RwaAssetProfile
  tokens: RwaToken[]
}

export const RWA_ASSET_TYPES = ['stock', 'index', 'commodity'] as const

export interface RwaAssetProfile {
  /** One or two sentences */
  description: string
  /** `RWA_SECTORS` sector, `RWA_SECTOR_SEPARATOR` and industry, e.g. `Information Technology · Semiconductors` */
  sector: string
  /** Official site, `https`. Written by `update-websites` or by hand, never by `update-profiles` */
  website?: string
}

/** Stats of every asset token on every network it has */
export interface RwaAssetTokenStats extends DegradableResponse {
  ticker: string
  tokens: RwaChainTokenStats[]
}

export type RwaAssetType = (typeof RWA_ASSET_TYPES)[number]

export const RWA_ASSET_TYPE_LABELS: Record<RwaAssetType, string> = {
  stock: 'Stock',
  index: 'ETF',
  commodity: 'Commodity',
}

/** CoinGecko tokenized market of an RWA over every chain and issuer. Server-only: never sent in a response */
export interface RwaAggregateMarket {
  /** USD */
  price: number | null
  /** Percent, e.g. `2.5` for +2.5% */
  change24h: number | null
  /** USD */
  dayLow: number | null
  /** USD */
  dayHigh: number | null
  /** USD */
  marketCap: number | null
  /** USD */
  volume24h: number | null
  /** ISO 8601 */
  updatedAt: string | null
  /** Hourly USD prices over the last 7 days, oldest first, ending at `updatedAt`. Empty when CoinGecko has none */
  sparkline7d: number[]
}

export interface RwaAssetListItem extends RwaAssetWithMarket {
  /** 1D price of the RWA market, from its 7d sparkline */
  series: RwaChartPoint[] | null
}

/** Newest first. `source` is `null` for an asset without `newsFeed` */
export interface RwaAssetNews extends DegradableResponse {
  source: string | null
  items: RwaNewsItem[]
}

export interface RwaAssetsFilter {
  type?: RwaAssetType
  /** Matches assets with a token of one of these issuers, on one of `chainIds` when both are set */
  issuers?: string[]
  chainIds?: number[]
  /** USD */
  minMarketCap?: number
  /** USD */
  minVolume24h?: number
  /** Matches ticker, title or token symbol; profile description and small typos only when none of those match */
  query?: string
  tickers?: string[]
}

/** The registry fields a client page needs to match, show and filter tokens of every asset */
export interface RwaAssetSummary extends Pick<RwaAsset, 'ticker' | 'title' | 'logoUrl' | 'type'> {
  tokens: RwaTokenSummary[]
}

export interface RwaAssetWithMarket extends RwaAsset {
  market: RwaMarketData | null
}

export interface RwaChainTokenStats extends RwaTokenNetworkStats {
  chainId: number
}

/** `RwaAggregateMarket` of the asset, plus the markets of its tokens */
export interface RwaMarketData extends Omit<RwaAggregateMarket, 'sparkline7d'> {
  /** Keyed by `RwaToken.coingeckoId`. Filled by `/asset/{ticker}` and tickers-filtered `/assets` only, `{}` elsewhere */
  tokens: Record<string, RwaTokenMarketData>
  /**
   * Shares of the underlying one token stands for, from the issuer. Keyed by `getTokenKey`, tokens without a known
   * multiplier are missing. Filled like `tokens`
   */
  sharesPerToken: Record<string, number>
}

export interface RwaMarketOverview extends DegradableResponse {
  totals: RwaMarketOverviewTotals
  /** Max 3, by 24h volume */
  mostTraded: RwaMarketOverviewItem[]
  /** Max 3, `change24h > 0` */
  gainers: RwaMarketOverviewItem[]
  /** Max 3, `change24h < 0` */
  losers: RwaMarketOverviewItem[]
  /** ISO 8601, latest `RwaMarketData.updatedAt` */
  updatedAt: string | null
  /** `allowedTradingTime` of the first registry asset that has one */
  tradingTime: RwaTradingTime | null
}

export interface RwaMarketOverviewItem {
  ticker: string
  title: string
  /** `RwaAsset.logoUrl` */
  logoUrl: string | null
  /** Percent */
  change24h: number | null
  /** USD, CoinGecko tokenized market */
  volume24h: number | null
  /** Hourly DEX volume in `mostTraded`, 1D price in movers */
  series: RwaChartPoint[] | null
}

export interface RwaMarketOverviewTotals {
  /** USD */
  marketCap: number | null
  /** USD */
  volume24h: number | null
  /** 7 days, hourly */
  marketCapSeries: RwaChartPoint[] | null
}

export interface RwaNewsFeed {
  /** Shown beside every item, e.g. `NVIDIA Newsroom` */
  source: string
  /** RSS 2.0 or Atom, `https` */
  url: string
}

export interface RwaNewsItem {
  title: string
  /** `https` */
  url: string
  /** ISO 8601 */
  publishedAt: string | null
}

export interface RwaRegistry {
  version: string
  /** ISO 8601 */
  lastModificationTime: string
  assets: RwaAsset[]
}

export interface RwaToken {
  chainId: number
  address: string
  symbol: string
  name: string
  decimals: number
  /** Company that tokenizes the asset, e.g. `xStocks` */
  issuer: string
  /** CoinGecko coin id of this token, used to fetch market data */
  coingeckoId?: string
}

/** Market data of one CoinGecko coin, which is shared by the token deployments on all networks */
export interface RwaTokenMarketData {
  /** USD */
  price: number | null
  /** USD */
  marketCap: number | null
  /** USD */
  volume24h: number | null
  logoUrl: string | null
}

export interface RwaTokenNetworkStats {
  address: string
  /** USD, DEX trades on the network */
  dexVolume24h: number | null
}

export type RwaTokenSummary = Pick<RwaToken, 'chainId' | 'address' | 'symbol' | 'decimals' | 'issuer' | 'coingeckoId'>

/** A window around an issuer's corporate action, when trading its tokens is paused */
export interface RwaTradingPause {
  issuer: string
  /** ISO 8601 */
  start: string
  /** ISO 8601 */
  end: string
}

export interface RwaTradingTime {
  title: string
  /** `HH:mm` in `timeZone` */
  start: string
  /** `HH:mm` in `timeZone` */
  end: string
  /** IANA time zone of the exchange, e.g. `America/New_York` */
  timeZone: string
}

export const RWA_SORT_FIELDS = ['priority', 'marketCap', 'volume24h', 'change24h', 'price', 'ticker', 'title'] as const

export interface RwaAssetResponse extends RwaAssetWithMarket, DegradableResponse {
  /** The next pause of the asset's tokens, until it ends. `null` when none is scheduled */
  tradingPause: RwaTradingPause | null
}

/** Assets requested by ticker over as many `/assets` pages as needed */
export interface RwaAssetsByTickers extends DegradableResponse {
  items: RwaAssetListItem[]
  /** `/rwas/markets` failed, so asset prices are missing or from the last successful load */
  marketsDegraded: boolean
  /** `/coins/markets` failed, so token prices are missing or from the last successful load */
  tokenMarketsDegraded: boolean
  /** ISO 8601, when `/rwas/markets` can be retried. `null` when it can be retried now */
  marketsRetryAt: string | null
  /** ISO 8601, when `/coins/markets` can be retried. `null` when it can be retried now */
  tokenMarketsRetryAt: string | null
}

export interface RwaAssetsPage extends RwaAssetsByTickers {
  page: number
  pageSize: number
  total: number
  /** Assets of the selected type with no other filter applied */
  typeTotal: number
  totalPages: number
  /** Issuers in the registry, for the filter */
  issuers: string[]
  /** Networks in the registry, for the filter */
  chainIds: number[]
}

export interface RwaAssetsSearchResult extends DegradableResponse {
  items: RwaAssetWithMarket[]
}

export type RwaSortField = (typeof RWA_SORT_FIELDS)[number]

export type RwaSortOrder = 'asc' | 'desc'

export const RWA_CHART_RANGES = ['1D', '1W', '1M', '1Y', 'ALL'] as const

export const RWA_CHART_TYPES = ['line', 'candles'] as const

/** `stock`: the underlying share on its exchange, from a stock data provider. `tokenized`: its tokens, from CoinGecko */
export const RWA_MARKET_KINDS = ['stock', 'tokenized'] as const

export const RWA_QUOTE_SIDES = ['buy', 'sell'] as const

/** Quotes of every asset token on one network against a fixed USDC amount */
export interface RwaAssetQuotes extends DegradableResponse {
  ticker: string
  chainId: number
  side: RwaQuoteSide
  /** USD, spent on `buy` and received on `sell` */
  amountUsd: number
  quotes: RwaTokenQuote[]
}

export interface RwaAssetStock extends DegradableResponse {
  ticker: string
  /** `null` when no stock data provider covers the asset */
  market: RwaStockMarket | null
}

/** USD */
export interface RwaCandle {
  /** Unix seconds of the candle open */
  time: number
  open: number
  high: number
  low: number
  close: number
}

export interface RwaCandleChart extends DegradableResponse {
  ticker: string
  range: RwaChartRange
  candles: RwaCandle[]
}

export interface RwaChart extends DegradableResponse {
  ticker: string
  range: RwaChartRange
  points: RwaChartPoint[]
}

export interface RwaChartPoint {
  /** Unix seconds */
  time: number
  /** USD */
  value: number
}

export type RwaChartRange = (typeof RWA_CHART_RANGES)[number]

export type RwaChartType = (typeof RWA_CHART_TYPES)[number]

export type RwaMarketKind = (typeof RWA_MARKET_KINDS)[number]

export type RwaQuoteSide = (typeof RWA_QUOTE_SIDES)[number]

/** The underlying share on its exchange, including extended sessions */
export interface RwaStockMarket {
  /** USD */
  price: number
  /** Percent over the last 24h, e.g. `2.5` for +2.5% */
  change24h: number | null
  /** USD, over the last 24h */
  dayLow: number | null
  /** USD, over the last 24h */
  dayHigh: number | null
  /** USD */
  yearLow: number | null
  /** USD */
  yearHigh: number | null
  /** USD, of the company or fund */
  marketCap: number | null
  /** USD traded over the last 24h, estimated as shares traded × `price` */
  volume24h: number | null
  /** ISO 8601 */
  updatedAt: string
  /** Name of the provider the data came from, e.g. `Ondo` */
  provider: string
}

/** [Token list](https://tokenlists.org) of every token in the registry */
export interface RwaTokenList {
  name: string
  /** ISO 8601 */
  timestamp: string
  version: { major: number; minor: number; patch: number }
  tokens: RwaTokenListToken[]
}

export interface RwaTokenListToken extends Omit<RwaToken, 'coingeckoId' | 'issuer'> {
  extensions: { ticker: string }
}

export interface RwaTokenQuote {
  address: string
  /** Atoms of the asset token, received on `buy` and spent on `sell`. `null` when there is no quote */
  amount: string | null
  /** `true` when the order book simulated the trade. Unverified amounts can be far off */
  verified: boolean
  /** Order book `errorType` (e.g. `NoLiquidity`), or `Unavailable` when the order book could not be reached */
  error: string | null
}
