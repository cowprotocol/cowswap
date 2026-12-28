import { atom } from 'jotai'

import type { Query, QueryClient, QueryFilters } from '@tanstack/react-query'

import { areAddressesEqual, getAddressKey } from '@cowprotocol/cow-sdk'
import type { OnFulfilledOrderPayload } from '@cowprotocol/events'

import { atomFamily } from 'jotai-family'
import { atomWithQuery, queryClientAtom } from 'jotai-tanstack-query'

import { AWAIT_ORDER_MS, awaitedActivityOrderAtom, isAwaitingActivityOrder } from './awaitedOrders'
import { filledOrdersAtom } from './balanceSnapshotAtoms'
import { createOpenOrdersLoader, type OnClosedOrFilled } from './createOpenOrdersLoader'
import { addFilledActivity, filledActivityQueryAtomFamily } from './filledActivityRows'
import { applyOrderCancellations, orderCancellationsAtom } from './orderCancellations'
import { postedOrdersAtom, removePostedOrdersAtom } from './postedOrdersAtom'
import { awaitFilledBalances, claimFill, trackClosedOrders } from './trackClosedOrders'

import { type Activity, activityProvider } from '../api/activity'
import { mergeFilledActivity } from '../lib/filledActivity'
import { getMsUntilRefetch } from '../lib/getMsUntilRefetch'
import { getAwaitedOrders, getPostedOpenOrders } from '../lib/postedOrder'

import type { OpenOrder } from '../api/openOrders'
import type { RwaTokenSummary } from '@/entities/asset'

import { RWA_QUERY_KEY_ROOT } from '@/shared/api'

export interface AccountQueryParams {
  owner: string
  /** Identifies `tokens` in the query key, e.g. an asset ticker */
  scope: string
  tokens: RwaTokenSummary[]
}

const OPEN_ORDERS_REFRESH_INTERVAL_MS = 15_000
const NEWEST_OPEN_ORDERS_REFRESH_INTERVAL_MS = 2_000
const ACTIVITY_REFRESH_INTERVAL_MS = 60_000
const AWAITED_ACTIVITY_REFRESH_INTERVAL_MS = 2_000
const ACTIVITY_LIMIT = 50

const closedPostedOrderAtom = atom<(uid: string) => void, [string], void>(
  (_get, { setSelf }) => setSelf,
  (_get, set, uid) => set(removePostedOrdersAtom, [uid]),
)

function areParamsEqual(a: AccountQueryParams, b: AccountQueryParams): boolean {
  return areAddressesEqual(a.owner, b.owner) && a.scope === b.scope
}

function getOpenOrdersQueryKey({ owner, scope }: AccountQueryParams): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'open-orders', getAddressKey(owner), scope]
}

function removeFromOtherLists(queryClient: QueryClient, { owner, scope }: AccountQueryParams, uids: string[]): void {
  if (!uids.length) return

  const otherLists: QueryFilters = {
    queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders', getAddressKey(owner)],
    predicate: ({ queryKey }) => queryKey.at(-1) !== scope,
  }

  queryClient.setQueriesData<OpenOrder[]>(otherLists, (orders) => orders?.filter(({ uid }) => !uids.includes(uid)))
  void queryClient.cancelQueries(otherLists)
}

export const openOrdersQueryAtomFamily = atomFamily((params: AccountQueryParams) => {
  const { owner, scope } = params
  const queryKey = getOpenOrdersQueryKey(params)
  const loader = createOpenOrdersLoader(params, queryKey)
  const closedOrdersTrackerAtom = atom<OnClosedOrFilled, Parameters<OnClosedOrFilled>, void>(
    (_get, { setSelf }) => setSelf,
    (get, set, closedOrFilled, latest) => {
      const queryClient = get(queryClientAtom)
      const closedUids = closedOrFilled
        .map(({ uid }) => uid)
        .filter((uid) => !latest.some((order) => order.uid === uid))

      removeFromOtherLists(queryClient, params, closedUids)
      set(removePostedOrdersAtom, closedUids)
      trackClosedOrders(queryClient, set, params, closedOrFilled)
    },
  )

  const allOrdersQueryAtom = atomWithQuery((get) => {
    const cancellations = get(orderCancellationsAtom)
    const queryClient = get(queryClientAtom)
    const onClosedOrFilled = get(closedOrdersTrackerAtom)

    return {
      queryKey,
      queryFn: () => loader.loadAll(queryClient, onClosedOrFilled),
      select: (orders: OpenOrder[]) => applyOrderCancellations(orders, cancellations),
      refetchInterval: ({ state }: Query<OpenOrder[], Error>) =>
        getMsUntilRefetch(state, OPEN_ORDERS_REFRESH_INTERVAL_MS, Date.now()),
      staleTime: 0,
      gcTime: Infinity,
    }
  })

  const awaitedOrdersAtom = atom((get) =>
    getAwaitedOrders(get(postedOrdersAtom), params, get(allOrdersQueryAtom).data, Date.now()),
  )

  const isRefreshedAtom = atom((get) => !!get(allOrdersQueryAtom).data?.length || !!get(awaitedOrdersAtom).length)

  const newestOrdersRefreshAtom = atomWithQuery((get) => {
    const queryClient = get(queryClientAtom)
    const posted = get(postedOrdersAtom)
    const onClosedOrFilled = get(closedOrdersTrackerAtom)

    return {
      queryKey: [RWA_QUERY_KEY_ROOT, 'known-open-orders-refresh', getAddressKey(owner), scope],
      queryFn: () => {
        const known = queryClient.getQueryData<OpenOrder[]>(queryKey)
        const awaited = getAwaitedOrders(posted, params, known, Date.now())

        loader.refreshNewest(
          queryClient,
          awaited.map(({ chainId }) => chainId),
          onClosedOrFilled,
        )

        return null
      },
      enabled: get(isRefreshedAtom),
      initialData: null,
      staleTime: Infinity,
      refetchInterval: NEWEST_OPEN_ORDERS_REFRESH_INTERVAL_MS,
    }
  })

  const addPostedOrdersAtom = atomWithQuery((get) => {
    const queryClient = get(queryClientAtom)
    const posted = getPostedOpenOrders(get(postedOrdersAtom), params)
    const onClosed = get(closedPostedOrderAtom)

    return {
      queryKey: [RWA_QUERY_KEY_ROOT, 'posted-orders', getAddressKey(owner), scope, posted.map(({ uid }) => uid)],
      queryFn: () => {
        loader.addPosted(queryClient, posted, onClosed)

        return null
      },
      enabled: !!posted.length,
      staleTime: 0,
    }
  })

  return atom((get) => {
    get(newestOrdersRefreshAtom)
    get(addPostedOrdersAtom)
    const query = get(allOrdersQueryAtom)

    return { ...query, isAwaitingOrder: !query.data?.length && !!get(awaitedOrdersAtom).length }
  })
}, areParamsEqual)

export const activityQueryAtomFamily = atomFamily(({ owner, scope, tokens }: AccountQueryParams) => {
  const loadedActivityQueryAtom = atomWithQuery((get) => {
    const awaited = get(awaitedActivityOrderAtom)

    return {
      queryKey: [RWA_QUERY_KEY_ROOT, 'activity', getAddressKey(owner), scope],
      queryFn: () => activityProvider.getActivity({ owner, tokens, limit: ACTIVITY_LIMIT }),
      refetchInterval: ({ state }: Query<Activity[], Error>) =>
        isAwaitingActivityOrder(awaited, { owner, scope }, state.data)
          ? AWAITED_ACTIVITY_REFRESH_INTERVAL_MS
          : ACTIVITY_REFRESH_INTERVAL_MS,
      gcTime: Infinity,
    }
  })

  return atom((get) => {
    const query = get(loadedActivityQueryAtom)
    const filled = get(filledActivityQueryAtomFamily(owner)).data
    const data = mergeFilledActivity(query.data ?? [], filled, tokens, Date.now())

    return { ...query, data: data.length ? data : query.data }
  })
}, areParamsEqual)

export const addFilledOrderAtom = atom(
  null,
  (
    get,
    set,
    params: AccountQueryParams,
    { chainId, order }: Pick<OnFulfilledOrderPayload, 'chainId' | 'order'>,
  ): void => {
    if (!claimFill(set, order)) return

    const queryClient = get(queryClientAtom)
    const { uid, sellToken, buyToken, executedBuyAmount } = order
    const openOrder = queryClient
      .getQueryData<OpenOrder[]>(getOpenOrdersQueryKey(params))
      ?.find((known) => known.uid === uid)

    void addFilledActivity(queryClient, params, { chainId, order, counterToken: openOrder?.counterToken })
    const until = Date.now() + AWAIT_ORDER_MS
    set(filledOrdersAtom, (orders) => [
      ...orders,
      { owner: params.owner, uid, chainId, sellToken, buyToken, executedBuyAmount, until },
    ])
    void awaitFilledBalances(queryClient, set, params, chainId, order)
  },
)
