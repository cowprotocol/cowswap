import { type QueryClient, type QueryKey, replaceEqualDeep } from '@tanstack/react-query'

import { isSupportedChain, type SupportedChainId } from '@cowprotocol/cow-sdk'

import { isOrderClosed } from '../api/isOrderClosed'
import { getOpenOrder, getOpenOrders, type OpenOrder, type OpenOrdersQuery, refreshOpenOrders } from '../api/openOrders'
import { applyOrdersRefresh, getChainOrders, mergeCheckedOrders, sortNewestFirst } from '../lib/chainOrders'
import { getClosedOrFilledOrders } from '../lib/getClosedOrFilledOrders'
import { getUnlistedPostedOrders, keepPostedOrders } from '../lib/postedOrder'
import { getSupportedChainIds } from '../lib/tradeLeg'

const MAX_POSTED_ORDERS_BY_ID = 5

export type OnClosedOrFilled = (closedOrFilled: OpenOrder[], latest: OpenOrder[]) => void

export interface OpenOrdersLoader {
  addPosted(queryClient: QueryClient, posted: OpenOrder[], onClosed: (uid: string) => void): void
  loadAll(queryClient: QueryClient, onClosedOrFilled: OnClosedOrFilled): Promise<OpenOrder[]>
  refreshNewest(queryClient: QueryClient, awaitedChainIds: number[], onClosedOrFilled: OnClosedOrFilled): void
}

export function createOpenOrdersLoader(query: OpenOrdersQuery, queryKey: QueryKey): OpenOrdersLoader {
  const runningChainIds = new Set<number>()
  const addedPostedUids = new Set<string>()
  const checkedAt = new Map<string, number>()
  let isLoaded = false

  function getKnownOrders(queryClient: QueryClient): OpenOrder[] {
    return queryClient.getQueryData<OpenOrder[]>(queryKey) ?? []
  }

  function addOrders(queryClient: QueryClient, orders: OpenOrder[]): void {
    const known = getKnownOrders(queryClient)
    const added = orders.filter(({ uid }) => !known.some((order) => order.uid === uid) && !checkedAt.has(uid))

    if (added.length) queryClient.setQueryData<OpenOrder[]>(queryKey, sortNewestFirst([...known, ...added]))
  }

  async function addOlderPosted(
    queryClient: QueryClient,
    order: OpenOrder,
    onClosed: (uid: string) => void,
  ): Promise<void> {
    if (!isSupportedChain(order.chainId)) return

    const latest = await getOpenOrder(order.chainId, order, query.tokens)

    if (latest) addOrders(queryClient, [latest])
    else onClosed(order.uid)
  }

  async function refreshChain(
    queryClient: QueryClient,
    chainId: SupportedChainId,
    onClosedOrFilled: OnClosedOrFilled,
  ): Promise<void> {
    const startedAt = Date.now()
    const before = getKnownOrders(queryClient)
    const refresh = await refreshOpenOrders(chainId, query, getChainOrders(before, chainId))
    const known = getKnownOrders(queryClient)
    const { orders, checkedUids } = applyOrdersRefresh(known, before, refresh)

    checkedUids.forEach((uid) => checkedAt.set(uid, startedAt))

    if (replaceEqualDeep(known, orders) === known) return

    queryClient.setQueryData(queryKey, orders, { updatedAt: queryClient.getQueryState(queryKey)?.dataUpdatedAt })
    reportClosedOrFilled(known, orders, onClosedOrFilled)
  }

  return {
    addPosted: (queryClient, posted, onClosed) => {
      const added = posted.filter(({ uid }) => !addedPostedUids.has(uid))
      const isRecent = ({ postedUntil = 0 }: OpenOrder): boolean => postedUntil > Date.now()

      added.forEach(({ uid }) => addedPostedUids.add(uid))
      addOrders(queryClient, added.filter(isRecent))
      void loadInBatches(
        added.filter((order) => !isRecent(order)),
        ({ uid }) => getKnownOrders(queryClient).some((order) => order.uid === uid),
        (order) => addOlderPosted(queryClient, order, onClosed).catch(() => void addedPostedUids.delete(order.uid)),
      )
    },
    loadAll: async (queryClient, onClosedOrFilled) => {
      const startedAt = Date.now()
      const loaded = await getOpenOrders(
        query,
        () => getKnownOrders(queryClient),
        (chainOrders) => !isLoaded && addOrders(queryClient, chainOrders),
      )
      const closedUids = await loadClosedPostedUids(getKnownOrders(queryClient), loaded)
      const known = getKnownOrders(queryClient)
      const latest = mergeCheckedOrders(loaded, known, ({ uid }) => (checkedAt.get(uid) ?? 0) >= startedAt)
      const orders = keepPostedOrders(known, latest, closedUids, Date.now())

      isLoaded = true
      reportClosedOrFilled(known, orders, onClosedOrFilled)

      return orders
    },
    refreshNewest: (queryClient, awaitedChainIds, onClosedOrFilled) => {
      const known = getKnownOrders(queryClient)

      getSupportedChainIds(query.tokens)
        .filter((chainId) => awaitedChainIds.includes(chainId) || getChainOrders(known, chainId).length)
        .filter((chainId) => !runningChainIds.has(chainId))
        .forEach((chainId) => {
          runningChainIds.add(chainId)
          void refreshChain(queryClient, chainId, onClosedOrFilled)
            .catch(() => undefined)
            .finally(() => runningChainIds.delete(chainId))
        })
    },
  }
}

async function loadClosedPostedUids(known: OpenOrder[], loaded: OpenOrder[]): Promise<string[]> {
  const uids = await Promise.all(
    getUnlistedPostedOrders(known, loaded, Date.now()).map(async ({ uid, chainId }) =>
      isSupportedChain(chainId) && (await isOrderClosed(uid, chainId)) ? [uid] : [],
    ),
  )

  return uids.flat()
}

async function loadInBatches(
  orders: OpenOrder[],
  isKnown: (order: OpenOrder) => boolean,
  load: (order: OpenOrder) => Promise<void>,
): Promise<void> {
  for (let start = 0; start < orders.length; start += MAX_POSTED_ORDERS_BY_ID) {
    const batch = orders.slice(start, start + MAX_POSTED_ORDERS_BY_ID)

    await Promise.all(batch.filter((order) => !isKnown(order)).map(load))
  }
}

function reportClosedOrFilled(known: OpenOrder[], latest: OpenOrder[], onClosedOrFilled: OnClosedOrFilled): void {
  const orders = getClosedOrFilledOrders(known, latest)

  if (orders.length) onClosedOrFilled(orders, latest)
}
