'use client'

import { useAtomValue } from 'jotai'
import { useCallback, useMemo } from 'react'

import { queryClientAtom } from 'jotai-tanstack-query'

import { portfolioMarketsQueryAtomFamily } from './portfolioMarketsQueryAtom'

import { getHeldTickersKey } from '../lib/heldTickers'
import { buildHoldings, holdingsUseTokenPrice, type Holding, type HoldingPrices } from '../lib/holdings'
import { matchesPortfolioFilter, type PortfolioFilter } from '../lib/portfolioFilter'
import { getPricesRetryAt } from '../lib/pricesRetryAt'

import { getTokenKey, type RwaAssetSummary, type RwaAssetWithMarket, type RwaTokenSummary } from '@/entities/asset'
import {
  type AccountQueryParams,
  type Activity,
  activityQueryAtomFamily,
  addNewerItems,
  getCachedAccountItems,
  type OpenOrder,
  openOrdersQueryAtomFamily,
  orderCancellationsAtom,
  type Position,
  type TradeLeg,
  useAccountBalanceSnapshots,
} from '@/widgets/account'

const PORTFOLIO_SCOPE = 'portfolio'

export interface BalancesProgress {
  /** Networks whose current load has finished */
  loaded: number
  total: number
  isLoading: boolean
  /** ms, the oldest network snapshot */
  updatedAt: number | null
}

export interface Portfolio {
  /** `null` until the balances are loaded */
  holdings: Holding[] | null
  /** `holdings` matching the filter */
  filteredHoldings: Holding[] | null
  balancesError: Error | null
  /** Chains whose balances are missing or outdated in `holdings` */
  failedChainIds: number[]
  balancesProgress: BalancesProgress
  refreshBalances(): void
  orders: TabData<OpenOrder>
  refreshOrders(): void
  activity: TabData<Activity>
  refreshActivity(): void
  getLogoUrl(asset: RwaAssetSummary, token?: RwaTokenSummary): string | null
  getTokenLogoUrl(token: RwaTokenSummary): string | null
  /** ISO 8601, `null` while market data is loading */
  pricesUpdatedAt: string | null
  /** No market data and no error yet: every holding is unpriced until it loads */
  arePricesLoading: boolean
  /** Market or retained token prices failed to refresh */
  arePricesDegraded: boolean
  arePricesRefreshing: boolean
  /** Epoch ms, when a retry can refresh the degraded prices. `null` when a retry can run now */
  pricesRetryAt: number | null
  refreshPrices(): void
}

export interface TabData<T> {
  data: T[] | undefined
  dataUpdatedAt: number
  error: Error | null
  isFetching: boolean
}

interface PortfolioInput {
  activity: Portfolio['activity']
  arePricesFetching: boolean
  assets: RwaAssetSummary[]
  assetsByTokenKey: Map<string, RwaAssetSummary>
  balancesError: Error | null
  balancesProgress: BalancesProgress
  failedChainIds: number[]
  filter: PortfolioFilter
  heldTickersKey: string
  holdings: Holding[] | null
  markets: RwaAssetWithMarket[] | undefined
  marketsData:
    | {
        degraded: boolean
        marketsDegraded: boolean
        tokenMarketsDegraded: boolean
        marketsRetryAt: string | null
        tokenMarketsRetryAt: string | null
      }
    | undefined
  marketsError: Error | null
  orders: Portfolio['orders']
  positions: Position[] | null
  prices: HoldingPrices
  refreshActivity(): void
  refreshBalances(): void
  refreshOrders(): void
  refreshPrices(): void
}

export function usePortfolio(owner: string, assets: RwaAssetSummary[], filter: PortfolioFilter): Portfolio {
  const tokens = useMemo(() => assets.flatMap((asset) => asset.tokens), [assets])
  const assetsByTokenKey = useMemo(
    () => new Map(assets.flatMap((asset) => asset.tokens.map((token) => [getTokenKey(token), asset] as const))),
    [assets],
  )
  const params = useMemo((): AccountQueryParams => ({ owner, scope: PORTFOLIO_SCOPE, tokens }), [owner, tokens])

  const balances = useAccountBalanceSnapshots(owner, tokens)
  const { positions, error: balancesError, failedChainIds, refresh: refreshBalances } = balances
  const { loadedChains, totalChains, isFetching, updatedAt } = balances
  const balancesProgress = useMemo(
    (): BalancesProgress => ({ loaded: loadedChains, total: totalChains, isLoading: isFetching, updatedAt }),
    [isFetching, loadedChains, totalChains, updatedAt],
  )
  const heldTickersKey = useMemo(
    () => getHeldTickersKey(positions, (token) => assetsByTokenKey.get(getTokenKey(token))),
    [positions, assetsByTokenKey],
  )
  const marketsQuery = useAtomValue(portfolioMarketsQueryAtomFamily(heldTickersKey))
  const { data: marketsData, error: marketsError, isFetching: arePricesFetching, refetch: refetchPrices } = marketsQuery
  const markets = marketsData?.items
  const refreshPrices = useCallback(() => void refetchPrices(), [refetchPrices])
  const { orders, refreshOrders } = useNewestOrders(params)
  const { activity, refreshActivity } = useNewestActivity(params)

  const prices = useMemo(() => getHoldingPrices(markets), [markets])
  const holdings = useMemo(() => positions && buildHoldings(assets, positions, prices), [assets, positions, prices])

  return useMemo(
    (): Portfolio =>
      toPortfolio({
        activity,
        arePricesFetching,
        assets,
        assetsByTokenKey,
        balancesError,
        balancesProgress,
        failedChainIds,
        filter,
        heldTickersKey,
        holdings,
        markets,
        marketsData,
        marketsError,
        orders,
        positions,
        prices,
        refreshActivity,
        refreshBalances,
        refreshOrders,
        refreshPrices,
      }),
    [
      activity,
      arePricesFetching,
      assets,
      assetsByTokenKey,
      balancesError,
      balancesProgress,
      failedChainIds,
      filter,
      heldTickersKey,
      holdings,
      markets,
      marketsData,
      marketsError,
      orders,
      positions,
      prices,
      refreshActivity,
      refreshBalances,
      refreshOrders,
      refreshPrices,
    ],
  )
}

function getHoldingPrices(markets: RwaAssetWithMarket[] | undefined): HoldingPrices {
  const marketsByTicker = new Map(markets?.map((item) => [item.ticker, item.market]))
  const tokenPricesByKey = getTokenPricesByKey(markets)
  const sharesPerTokenByKey = new Map(markets?.flatMap(({ market }) => Object.entries(market?.sharesPerToken ?? {})))

  return {
    getAssetPrice: (asset) => marketsByTicker.get(asset.ticker)?.price ?? null,
    getTokenPrice: (token) => tokenPricesByKey.get(getTokenKey(token)) ?? null,
    getSharesPerToken: (token) => sharesPerTokenByKey.get(getTokenKey(token)) ?? null,
  }
}

function getPricesStatus(
  heldTickersKey: string,
  markets: RwaAssetWithMarket[] | undefined,
  marketsError: Error | null,
  marketsDegraded: boolean | undefined,
  tokenPricesDegraded: boolean,
  arePricesFetching: boolean,
): Pick<Portfolio, 'arePricesLoading' | 'arePricesDegraded' | 'arePricesRefreshing'> {
  const hasPricesResult = Boolean(markets || marketsError)

  return {
    arePricesLoading: heldTickersKey !== '' && !hasPricesResult,
    arePricesDegraded:
      heldTickersKey !== '' &&
      hasPricesResult &&
      (Boolean(marketsError) || marketsDegraded === true || tokenPricesDegraded),
    arePricesRefreshing: arePricesFetching && hasPricesResult,
  }
}

/** USD per token, keyed by `getTokenKey` */
function getTokenPricesByKey(markets: RwaAssetWithMarket[] | undefined): Map<string, number | null> {
  return new Map(
    markets?.flatMap(({ tokens, market }) =>
      tokens.flatMap(({ coingeckoId, ...token }) =>
        coingeckoId ? [[getTokenKey(token), market?.tokens[coingeckoId]?.price ?? null] as const] : [],
      ),
    ),
  )
}

function toPortfolio({
  activity,
  arePricesFetching,
  assets,
  assetsByTokenKey,
  balancesError,
  balancesProgress,
  failedChainIds,
  filter,
  heldTickersKey,
  holdings,
  markets,
  marketsData,
  marketsError,
  orders,
  positions,
  prices,
  refreshActivity,
  refreshBalances,
  refreshOrders,
  refreshPrices,
}: PortfolioInput): Portfolio {
  const getAsset = (token: RwaTokenSummary): RwaAssetSummary | undefined => assetsByTokenKey.get(getTokenKey(token))
  const matchesFilter = (token: RwaTokenSummary): boolean => !!getAsset(token) && matchesPortfolioFilter(filter, token)
  const filterLegs = <T extends TradeLeg>(legs: T[] | undefined): T[] | undefined =>
    legs?.filter((leg) => matchesFilter(leg.assetToken))
  const tokenPricesDegraded =
    marketsData?.tokenMarketsDegraded === true && holdings !== null && holdingsUseTokenPrice(holdings, prices)
  const pricesStatus = getPricesStatus(
    heldTickersKey,
    markets,
    marketsError,
    marketsData?.marketsDegraded,
    tokenPricesDegraded,
    arePricesFetching,
  )

  return {
    holdings,
    filteredHoldings:
      positions &&
      buildHoldings(
        assets,
        positions.filter(({ token }) => matchesFilter(token)),
        prices,
      ),
    balancesError,
    failedChainIds,
    balancesProgress,
    refreshBalances,
    orders: { ...orders, data: filterLegs(orders.data) },
    refreshOrders,
    activity: { ...activity, data: filterLegs(activity.data) },
    refreshActivity,
    getLogoUrl: (asset) => asset.logoUrl ?? null,
    getTokenLogoUrl: (token) => getAsset(token)?.logoUrl ?? null,
    pricesUpdatedAt: markets?.find((item) => item.market?.updatedAt)?.market?.updatedAt ?? null,
    ...pricesStatus,
    pricesRetryAt: getPricesRetryAt(marketsError, marketsData, tokenPricesDegraded),
    refreshPrices,
  }
}

function useNewestActivity(params: AccountQueryParams): { activity: TabData<Activity>; refreshActivity(): void } {
  const queryClient = useAtomValue(queryClientAtom)
  const { data, dataUpdatedAt, error, isFetching, refetch } = useAtomValue(activityQueryAtomFamily(params))
  const refreshActivity = useCallback(() => void refetch(), [refetch])

  const activity = useMemo(
    () => ({
      data:
        data &&
        addNewerItems(
          { items: data, updatedAt: dataUpdatedAt },
          getCachedAccountItems<Activity>(queryClient, 'activity', params.owner),
          ({ id }) => id,
          (a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0),
        ),
      dataUpdatedAt,
      error,
      isFetching,
    }),
    [data, dataUpdatedAt, error, isFetching, params.owner, queryClient],
  )

  return { activity, refreshActivity }
}

function useNewestOrders(params: AccountQueryParams): { orders: TabData<OpenOrder>; refreshOrders(): void } {
  const queryClient = useAtomValue(queryClientAtom)
  const cancellations = useAtomValue(orderCancellationsAtom)
  const { data, dataUpdatedAt, error, isFetching, refetch } = useAtomValue(openOrdersQueryAtomFamily(params))
  const refreshOrders = useCallback(() => void refetch(), [refetch])

  const orders = useMemo(
    () => ({
      data:
        data &&
        addNewerItems(
          { items: data, updatedAt: dataUpdatedAt },
          getCachedAccountItems<OpenOrder>(queryClient, 'open-orders', params.owner),
          ({ uid }) => uid,
          (a, b) => b.creationDate.localeCompare(a.creationDate),
        ).filter(({ uid }) => cancellations[uid]?.status !== 'cancelled'),
      dataUpdatedAt,
      error,
      isFetching,
    }),
    [cancellations, data, dataUpdatedAt, error, isFetching, params.owner, queryClient],
  )

  return { orders, refreshOrders }
}
