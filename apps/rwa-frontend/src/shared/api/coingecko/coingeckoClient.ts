import 'server-only'

import { withRetryBackoff } from './retryBackoff'

import { createCachedJsonFetcher, createCachedJsonFetcherWithMeta } from '../cachedJson'

/** `days` param of `/coins/{id}/market_chart` */
export type CoingeckoChartDays = '1' | '7' | '30' | '365' | 'max'

export interface CoingeckoMarket {
  id: string
  current_price: number | null
  market_cap: number | null
  total_volume: number | null
  image: string | null
  high_24h: number | null
  low_24h: number | null
  price_change_percentage_24h: number | null
  last_updated: string | null
}

export interface CoingeckoMarketChart {
  /** `[timestamp ms, price USD]` */
  prices: [number, number][]
}

/** `[timestamp ms of the candle close, open, high, low, close]`, USD */
export type CoingeckoOhlc = [number, number, number, number, number]

/** `[timestamp s, open, high, low, close, volume]`, USD */
export type CoingeckoOhlcvCandle = [number, number, number, number, number, number]

export type CoingeckoOhlcvTimeframe = 'day' | 'hour' | 'minute'

/** A token on one network, from the onchain (GeckoTerminal) API */
export interface CoingeckoOnchainToken {
  attributes: {
    address: string
    /** Decimal string, in token units */
    normalized_total_supply: string | null
    /** USD, decimal strings */
    volume_usd: { h24: string | null }
  }
}

export interface CoingeckoRwaMarket {
  id: string
  /** USD */
  tokenized_market_data: {
    current_price: number | null
    market_cap: number | null
    total_volume: number | null
    high_24h: number | null
    low_24h: number | null
    price_change_percentage_24h: number | null
    last_updated: string | null
    /** Hourly, oldest first */
    sparkline_in_7d?: { price: number[] }
  } | null
}

export interface CoingeckoRwaMarketChart {
  /** `[timestamp ms, price USD per share]` over every tokenized version of the RWA */
  tokenized_prices: [number, number][]
}

interface CoingeckoConfig {
  baseUrl: string
  headers: Record<string, string>
}

interface OnchainOhlcvResponse {
  data?: { attributes: { ohlcv_list: CoingeckoOhlcvCandle[] } }
}

interface OnchainTokensResponse {
  data?: CoingeckoOnchainToken[]
}

interface UpstreamErrorBody {
  status: { error_code: number }
}

const MARKETS_BATCH_SIZE = 250
const ONCHAIN_BATCH_SIZE = 30
const RWA_MARKETS_PAGE_SIZE = 250
const GECKOTERMINAL_BASE_URL = 'https://api.geckoterminal.com/api/v2'
/** Bump when a cached upstream payload changes shape: the data cache outlives deployments */
const RESPONSE_CACHE_KEY = ['coingecko-response', 'v2']
/** Fails a hanging request, so `withRetryBackoff` starts counting instead of waiting for the platform timeout */
const REQUEST_TIMEOUT_MS = 10_000

/** GeckoTerminal network ids */
const ONCHAIN_NETWORKS: Partial<Record<number, string>> = {
  1: 'eth',
  56: 'bsc',
  100: 'xdai',
  137: 'polygon_pos',
  8453: 'base',
  42161: 'arbitrum',
  43114: 'avax',
}

/**
 * Requests the batches of `batchIds` that hold any of `ids`, so callers passing the same `batchIds` share batch URLs.
 * The result has every coin of those batches
 */
export async function fetchCoinsMarkets(
  ids: string[],
  revalidateSeconds: number,
  batchIds: string[] = ids,
): Promise<{ markets: CoingeckoMarket[]; stale: boolean }> {
  const results = await Promise.all(
    getCoinsMarketsRequestUrls(ids, batchIds).map((url) =>
      fetchJsonWithMeta<CoingeckoMarket[]>(url, revalidateSeconds),
    ),
  )

  return {
    markets: results.flatMap(({ body }) => body),
    stale: results.some(({ stale }) => stale),
  }
}

export async function fetchMarketChart(
  id: string,
  days: CoingeckoChartDays,
  revalidateSeconds: number,
): Promise<CoingeckoMarketChart> {
  return fetchJson<CoingeckoMarketChart>(
    `${getConfig().baseUrl}/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`,
    revalidateSeconds,
  )
}

/** The candle size follows `days`: 30 minutes up to 2 days, 4 hours up to 30 days, 4 days above */
export async function fetchOhlc(
  id: string,
  days: CoingeckoChartDays,
  revalidateSeconds: number,
): Promise<CoingeckoOhlc[]> {
  return fetchJson<CoingeckoOhlc[]>(
    `${getConfig().baseUrl}/coins/${encodeURIComponent(id)}/ohlc?vs_currency=usd&days=${days}`,
    revalidateSeconds,
  )
}

/**
 * Candles of the token's most liquid pool, Pro plan only.
 * `null` without the Pro plan or when the onchain API doesn't index the network, empty for a token without pools.
 */
export async function fetchOnchainTokenOhlcv(
  chainId: number,
  address: string,
  timeframe: CoingeckoOhlcvTimeframe,
  limit: number,
  revalidateSeconds: number,
): Promise<CoingeckoOhlcvCandle[] | null> {
  const network = ONCHAIN_NETWORKS[chainId]

  if (!network || !isProPlan()) return null

  const response = await fetchJsonOrNotFound<OnchainOhlcvResponse>(
    `${getOnchainBaseUrl()}/networks/${network}/tokens/${address}/ohlcv/${timeframe}?aggregate=1&limit=${limit}&currency=usd`,
    revalidateSeconds,
  )

  return response?.data?.attributes.ohlcv_list ?? []
}

/**
 * Requests the batches of `batchAddresses` that hold any of `addresses`, like `fetchCoinsMarkets`.
 * `null` when the onchain API doesn't index the network
 */
export async function fetchOnchainTokens(
  chainId: number,
  addresses: string[],
  revalidateSeconds: number,
  batchAddresses: string[] = addresses,
): Promise<CoingeckoOnchainToken[] | null> {
  const network = ONCHAIN_NETWORKS[chainId]

  if (!network) return null

  const baseUrl = getOnchainBaseUrl()
  const results = await Promise.all(
    getBatchesOf(addresses, batchAddresses, ONCHAIN_BATCH_SIZE).map((batch) =>
      fetchJson<OnchainTokensResponse>(
        `${baseUrl}/networks/${network}/tokens/multi/${batch.join(',')}`,
        revalidateSeconds,
      ),
    ),
  )

  return results.flatMap(({ data }) => {
    if (!data) throw new Error('GeckoTerminal responded with no data')

    return data
  })
}

/** `id` is a RWA id (`/rwas/list`). `null` without the Pro plan or when CoinGecko has no such RWA */
export async function fetchRwaMarketChart(
  id: string,
  days: CoingeckoChartDays,
  revalidateSeconds: number,
): Promise<CoingeckoRwaMarketChart | null> {
  if (!isProPlan()) return null

  return fetchJsonOrNotFound<CoingeckoRwaMarketChart>(
    `${getConfig().baseUrl}/rwas/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`,
    revalidateSeconds,
  )
}

/**
 * Requests the pages that `expectedCount` markets fill concurrently, then the next ones until a short page.
 * Uncached and without retry backoff: the data cache would keep each page from a different moment,
 * so the caller caches the whole list
 */
export async function fetchRwaMarkets(expectedCount: number): Promise<CoingeckoRwaMarket[]> {
  const expectedPages = Math.max(1, Math.ceil(expectedCount / RWA_MARKETS_PAGE_SIZE))
  const pages = await Promise.all(Array.from({ length: expectedPages }, (_, index) => fetchRwaMarketsPage(index + 1)))

  for (let page = expectedPages + 1; (pages[pages.length - 1]?.length ?? 0) === RWA_MARKETS_PAGE_SIZE; page++) {
    pages.push(await fetchRwaMarketsPage(page))
  }

  return pages.flat()
}

export function getCoinsMarketsRequestUrls(ids: string[], batchIds: string[] = ids): string[] {
  const { baseUrl } = getConfig()

  return getBatchesOf(ids, batchIds, MARKETS_BATCH_SIZE).map(
    (batch) => `${baseUrl}/coins/markets?vs_currency=usd&per_page=${MARKETS_BATCH_SIZE}&ids=${batch.join(',')}`,
  )
}

class UpstreamError extends Error {
  constructor(url: string, status: number) {
    super(`CoinGecko ${new URL(url).pathname} responded with ${status}`)
    this.name = 'UpstreamError'
  }
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = []

  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size))

  return chunks
}

/** `null` when the upstream answers 404 and `allowNotFound` is set, otherwise a 404 is a failure */
const fetchCachedJson = createCachedJsonFetcher(RESPONSE_CACHE_KEY, requestJsonWithBackoff)
const fetchCachedJsonWithMeta = createCachedJsonFetcherWithMeta(RESPONSE_CACHE_KEY, requestJsonWithBackoff)

async function fetchJson<T>(url: string, revalidate: number): Promise<T> {
  return (await fetchCachedJson(url, revalidate, false)) as T
}

/** `null` when the upstream answers 404 */
async function fetchJsonOrNotFound<T>(url: string, revalidate: number): Promise<T | null> {
  return (await fetchCachedJson(url, revalidate, true)) as T | null
}

async function fetchJsonWithMeta<T>(url: string, revalidate: number): Promise<{ body: T; stale: boolean }> {
  const { body, stale } = await fetchCachedJsonWithMeta(url, revalidate, false)

  return { body: body as T, stale }
}

async function fetchRwaMarketsPage(page: number): Promise<CoingeckoRwaMarket[]> {
  const url = `${getConfig().baseUrl}/rwas/markets?per_page=${RWA_MARKETS_PAGE_SIZE}&page=${page}&sparkline=true`

  return (await requestJson(url, false)) as CoingeckoRwaMarket[]
}

/** Sorted batches of `batchItems` (plus `items` missing from it) that hold any of `items` */
function getBatchesOf(items: string[], batchItems: string[], size: number): string[][] {
  const wanted = new Set(items)
  const batches = chunk([...new Set([...batchItems, ...items])].sort(), size)

  return batches.filter((batch) => batch.some((item) => wanted.has(item)))
}

function getConfig(): CoingeckoConfig {
  const apiKey = process.env.COINGECKO_API_KEY

  if (!apiKey) return { baseUrl: 'https://api.coingecko.com/api/v3', headers: {} }

  if (isProPlan()) {
    return { baseUrl: 'https://pro-api.coingecko.com/api/v3', headers: { 'x-cg-pro-api-key': apiKey } }
  }

  return { baseUrl: 'https://api.coingecko.com/api/v3', headers: { 'x-cg-demo-api-key': apiKey } }
}

/** The keyless public API has no onchain endpoints, GeckoTerminal serves the same data for free */
function getOnchainBaseUrl(): string {
  return process.env.COINGECKO_API_KEY ? `${getConfig().baseUrl}/onchain` : GECKOTERMINAL_BASE_URL
}

function isProPlan(): boolean {
  return Boolean(process.env.COINGECKO_API_KEY) && process.env.COINGECKO_API_PLAN === 'pro'
}

function isUpstreamErrorBody(body: unknown): body is UpstreamErrorBody {
  if (typeof body !== 'object' || body === null || !('status' in body)) return false

  const { status } = body

  return typeof status === 'object' && status !== null && 'error_code' in status
}

/** `null` when the upstream answers 404 and `allowNotFound` is set */
async function requestJson(url: string, allowNotFound: boolean): Promise<unknown> {
  const response = await fetch(url, {
    headers: { accept: 'application/json', ...getConfig().headers },
    next: { revalidate: 0 },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  if (allowNotFound && response.status === 404) return null
  if (!response.ok) throw new UpstreamError(url, response.status)

  const body: unknown = await response.json()

  // GeckoTerminal reports rate limiting with HTTP 200 and an error `status`
  if (isUpstreamErrorBody(body)) throw new UpstreamError(url, body.status.error_code)

  return body
}

/** Shares one upstream call with the data cache refresh of the same URL */
function requestJsonWithBackoff(url: string, allowNotFound: boolean): Promise<unknown> {
  return withRetryBackoff(url, () => requestJson(url, allowNotFound))
}
