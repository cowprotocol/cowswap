import { atom } from 'jotai'

import { type Query, type QueryClient, replaceEqualDeep } from '@tanstack/react-query'

import { areAddressesEqual, getAddressKey } from '@cowprotocol/cow-sdk'

import { atomFamily } from 'jotai-family'
import { atomWithQuery, queryClientAtom } from 'jotai-tanstack-query'

import {
  awaitedActivityOrderAtom,
  awaitedOpenOrderAtom,
  isAwaitingActivityOrder,
  isAwaitingOpenOrder,
} from './awaitedOrders'
import { getBalancesQueryKey } from './balanceSnapshotAtoms'
import { applyOrderCancellations, orderCancellationsAtom } from './orderCancellations'

import { type Activity, activityProvider } from '../api/activity'
import { getOpenOrders, type OpenOrder, refreshOpenOrders } from '../api/openOrders'
import { hasClosedOrFilledOrders } from '../lib/hasClosedOrFilledOrders'

import type { RwaTokenSummary } from '@/entities/asset'

import { RWA_QUERY_KEY_ROOT } from '@/shared/api'

export interface AccountQueryParams {
  owner: string
  /** Identifies `tokens` in the query key, e.g. an asset ticker */
  scope: string
  tokens: RwaTokenSummary[]
}

const OPEN_ORDERS_REFRESH_INTERVAL_MS = 15_000
const KNOWN_OPEN_ORDERS_REFRESH_INTERVAL_MS = 2_000
const AWAITED_OPEN_ORDER_REFRESH_INTERVAL_MS = 2_000
const ACTIVITY_REFRESH_INTERVAL_MS = 60_000
const AWAITED_ACTIVITY_REFRESH_INTERVAL_MS = 2_000
const ACTIVITY_LIMIT = 50

function areParamsEqual(a: AccountQueryParams, b: AccountQueryParams): boolean {
  return areAddressesEqual(a.owner, b.owner) && a.scope === b.scope
}

function getActivityQueryKey(owner: string): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'activity', getAddressKey(owner)]
}

function getOpenOrdersQueryKey({ owner, scope }: AccountQueryParams): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'open-orders', getAddressKey(owner), scope]
}

async function refreshKnownOpenOrders(queryClient: QueryClient, params: AccountQueryParams): Promise<void> {
  const queryKey = getOpenOrdersQueryKey(params)
  const before = queryClient.getQueryState<OpenOrder[]>(queryKey)

  if (!before?.data?.length || before.fetchStatus !== 'idle') return

  const orders = replaceEqualDeep(before.data, await refreshOpenOrders(params, before.data))
  const after = queryClient.getQueryState<OpenOrder[]>(queryKey)

  if (orders === before.data || after?.data !== before.data || after.fetchStatus !== 'idle') return

  queryClient.setQueryData(queryKey, orders)
  if (hasClosedOrFilledOrders(before.data, orders)) refreshTradedData(queryClient, params.owner)
}

function refreshTradedData(queryClient: QueryClient, owner: string): void {
  const options = { cancelRefetch: false }

  void queryClient.invalidateQueries({ queryKey: getActivityQueryKey(owner) }, options)
  void queryClient.invalidateQueries({ queryKey: getBalancesQueryKey(owner) }, options)
}

const allOpenOrdersQueryAtomFamily = atomFamily((params: AccountQueryParams) => {
  const { owner, scope, tokens } = params
  const queryKey = getOpenOrdersQueryKey(params)

  return atomWithQuery((get) => {
    const cancellations = get(orderCancellationsAtom)
    const awaited = get(awaitedOpenOrderAtom)
    const queryClient = get(queryClientAtom)

    return {
      queryKey,
      queryFn: async () => {
        const orders = await getOpenOrders({ owner, tokens })

        if (hasClosedOrFilledOrders(queryClient.getQueryData<OpenOrder[]>(queryKey), orders)) {
          refreshTradedData(queryClient, owner)
        }

        return orders
      },
      select: (orders: OpenOrder[]) => applyOrderCancellations(orders, cancellations),
      refetchInterval: ({ state }: Query<OpenOrder[], Error>) =>
        isAwaitingOpenOrder(awaited, { owner, scope }, state.data)
          ? AWAITED_OPEN_ORDER_REFRESH_INTERVAL_MS
          : OPEN_ORDERS_REFRESH_INTERVAL_MS,
      staleTime: 0,
    }
  })
}, areParamsEqual)

const knownOpenOrdersRefreshAtomFamily = atomFamily((params: AccountQueryParams) => {
  const hasOrdersAtom = atom((get) => !!get(allOpenOrdersQueryAtomFamily(params)).data?.length)

  return atomWithQuery((get) => {
    const queryClient = get(queryClientAtom)

    return {
      queryKey: [RWA_QUERY_KEY_ROOT, 'known-open-orders-refresh', getAddressKey(params.owner), params.scope],
      queryFn: () => refreshKnownOpenOrders(queryClient, params).then(() => null),
      enabled: get(hasOrdersAtom),
      initialData: null,
      staleTime: Infinity,
      refetchInterval: KNOWN_OPEN_ORDERS_REFRESH_INTERVAL_MS,
    }
  })
}, areParamsEqual)

export const openOrdersQueryAtomFamily = atomFamily(
  (params: AccountQueryParams) =>
    atom((get) => {
      get(knownOpenOrdersRefreshAtomFamily(params))

      return get(allOpenOrdersQueryAtomFamily(params))
    }),
  areParamsEqual,
)

export const activityQueryAtomFamily = atomFamily(
  ({ owner, scope, tokens }: AccountQueryParams) =>
    atomWithQuery((get) => {
      const awaited = get(awaitedActivityOrderAtom)

      return {
        queryKey: [...getActivityQueryKey(owner), scope],
        queryFn: () => activityProvider.getActivity({ owner, tokens, limit: ACTIVITY_LIMIT }),
        refetchInterval: ({ state }: Query<Activity[], Error>) =>
          isAwaitingActivityOrder(awaited, { owner, scope }, state.data)
            ? AWAITED_ACTIVITY_REFRESH_INTERVAL_MS
            : ACTIVITY_REFRESH_INTERVAL_MS,
      }
    }),
  areParamsEqual,
)
