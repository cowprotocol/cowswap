import { atom } from 'jotai'

import type { Query, QueryClient } from '@tanstack/react-query'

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
import { createOpenOrdersLoader } from './createOpenOrdersLoader'
import { applyOrderCancellations, orderCancellationsAtom } from './orderCancellations'

import { type Activity, activityProvider } from '../api/activity'
import { getMsUntilRefetch } from '../lib/getMsUntilRefetch'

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

function refreshTradedData(queryClient: QueryClient, owner: string): void {
  const options = { cancelRefetch: false }

  void queryClient.invalidateQueries({ queryKey: getActivityQueryKey(owner) }, options)
  void queryClient.invalidateQueries({ queryKey: getBalancesQueryKey(owner) }, options)
}

export const openOrdersQueryAtomFamily = atomFamily((params: AccountQueryParams) => {
  const { owner, scope } = params
  const queryKey = [RWA_QUERY_KEY_ROOT, 'open-orders', getAddressKey(owner), scope]
  const loader = createOpenOrdersLoader(params, queryKey, (queryClient) => refreshTradedData(queryClient, owner))

  const allOrdersQueryAtom = atomWithQuery((get) => {
    const cancellations = get(orderCancellationsAtom)
    const awaited = get(awaitedOpenOrderAtom)
    const queryClient = get(queryClientAtom)

    return {
      queryKey,
      queryFn: () => loader.loadAll(queryClient),
      select: (orders: OpenOrder[]) => applyOrderCancellations(orders, cancellations),
      refetchInterval: ({ state }: Query<OpenOrder[], Error>) =>
        getMsUntilRefetch(
          state,
          isAwaitingOpenOrder(awaited, { owner, scope }, state.data)
            ? AWAITED_OPEN_ORDER_REFRESH_INTERVAL_MS
            : OPEN_ORDERS_REFRESH_INTERVAL_MS,
          Date.now(),
        ),
      staleTime: 0,
    }
  })

  const hasOrdersAtom = atom((get) => !!get(allOrdersQueryAtom).data?.length)

  const knownOrdersRefreshAtom = atomWithQuery((get) => {
    const queryClient = get(queryClientAtom)

    return {
      queryKey: [RWA_QUERY_KEY_ROOT, 'known-open-orders-refresh', getAddressKey(owner), scope],
      queryFn: () => {
        loader.refreshKnown(queryClient)

        return null
      },
      enabled: get(hasOrdersAtom),
      initialData: null,
      staleTime: Infinity,
      refetchInterval: KNOWN_OPEN_ORDERS_REFRESH_INTERVAL_MS,
    }
  })

  return atom((get) => {
    get(knownOrdersRefreshAtom)

    return get(allOrdersQueryAtom)
  })
}, areParamsEqual)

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
