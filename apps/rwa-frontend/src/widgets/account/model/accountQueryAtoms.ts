import type { Query, QueryFunctionContext } from '@tanstack/react-query'

import { areAddressesEqual, getAddressKey } from '@cowprotocol/cow-sdk'

import { atomFamily } from 'jotai-family'
import { atomWithQuery } from 'jotai-tanstack-query'

import {
  awaitedActivityOrderAtom,
  awaitedOpenOrderAtom,
  isAwaitingActivityOrder,
  isAwaitingOpenOrder,
} from './awaitedOrders'
import { applyOrderCancellations, orderCancellationsAtom } from './orderCancellations'

import { type Activity, activityProvider } from '../api/activity'
import { getOpenOrders, type OpenOrder, refreshTwapParts } from '../api/openOrders'
import { getSecondsUntilTwapUpdate } from '../lib/twapProgress'

import type { RwaTokenSummary } from '@/entities/asset'

import { RWA_QUERY_KEY_ROOT } from '@/shared/api'

export interface AccountQueryParams {
  owner: string
  /** Identifies `tokens` in the query key, e.g. an asset ticker */
  scope: string
  tokens: RwaTokenSummary[]
}

const OPEN_ORDERS_REFRESH_INTERVAL_MS = 15_000
const AWAITED_OPEN_ORDER_REFRESH_INTERVAL_MS = 2_000
const AWAITED_TWAP_PART_REFRESH_INTERVAL_MS = 1_000
const ACTIVITY_REFRESH_INTERVAL_MS = 60_000
const AWAITED_ACTIVITY_REFRESH_INTERVAL_MS = 2_000
const ACTIVITY_LIMIT = 50

export function getOpenOrdersRefreshInterval(orders: OpenOrder[], now: number, requestedAt: number): number {
  const twapUpdates = orders.map((order) => Math.ceil(getSecondsUntilUpdate(order, now) * 1000))

  return Math.max(
    AWAITED_TWAP_PART_REFRESH_INTERVAL_MS,
    Math.min(OPEN_ORDERS_REFRESH_INTERVAL_MS, requestedAt + OPEN_ORDERS_REFRESH_INTERVAL_MS - now, ...twapUpdates),
  )
}

function areParamsEqual(a: AccountQueryParams, b: AccountQueryParams): boolean {
  return areAddressesEqual(a.owner, b.owner) && a.scope === b.scope
}

function getSecondsUntilUpdate({ isCancelling, twapSchedule }: OpenOrder, now: number): number {
  return twapSchedule && !isCancelling ? getSecondsUntilTwapUpdate(twapSchedule, now / 1000) : Infinity
}

export const openOrdersQueryAtomFamily = atomFamily(({ owner, scope, tokens }: AccountQueryParams) => {
  let requestedAt = 0
  let loadedAt = 0

  return atomWithQuery((get) => {
    const cancellations = get(orderCancellationsAtom)
    const awaited = get(awaitedOpenOrderAtom)

    return {
      queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders', getAddressKey(owner), scope],
      queryFn: async ({ client, queryKey }: QueryFunctionContext) => {
        const now = Date.now()
        const state = client.getQueryState<OpenOrder[]>(queryKey)
        const previousOrders = state?.data ?? []
        const orders = applyOrderCancellations(previousOrders, cancellations)
        const dueUids = orders.filter((order) => getSecondsUntilUpdate(order, now) === 0).map(({ uid }) => uid)
        const canRefreshParts =
          !state?.isInvalidated &&
          now - loadedAt < OPEN_ORDERS_REFRESH_INTERVAL_MS &&
          !isAwaitingOpenOrder(awaited, { owner, scope }, orders)

        if (canRefreshParts && dueUids.length) return refreshTwapParts(previousOrders, dueUids)

        requestedAt = now
        loadedAt = 0

        const loadedOrders = await getOpenOrders({ owner, tokens, previousOrders })

        loadedAt = now

        return loadedOrders
      },
      select: (orders: OpenOrder[]) => applyOrderCancellations(orders, cancellations),
      refetchInterval: ({ state }: Query<OpenOrder[], Error>) => {
        if (isAwaitingOpenOrder(awaited, { owner, scope }, state.data)) return AWAITED_OPEN_ORDER_REFRESH_INTERVAL_MS
        if (state.status === 'error') return OPEN_ORDERS_REFRESH_INTERVAL_MS

        return getOpenOrdersRefreshInterval(
          applyOrderCancellations(state.data ?? [], cancellations),
          Date.now(),
          requestedAt,
        )
      },
    }
  })
}, areParamsEqual)

export const activityQueryAtomFamily = atomFamily(
  ({ owner, scope, tokens }: AccountQueryParams) =>
    atomWithQuery((get) => {
      const awaited = get(awaitedActivityOrderAtom)

      return {
        queryKey: [RWA_QUERY_KEY_ROOT, 'activity', getAddressKey(owner), scope],
        queryFn: () => activityProvider.getActivity({ owner, tokens, limit: ACTIVITY_LIMIT }),
        refetchInterval: ({ state }: Query<Activity[], Error>) =>
          isAwaitingActivityOrder(awaited, { owner, scope }, state.data)
            ? AWAITED_ACTIVITY_REFRESH_INTERVAL_MS
            : ACTIVITY_REFRESH_INTERVAL_MS,
      }
    }),
  areParamsEqual,
)
