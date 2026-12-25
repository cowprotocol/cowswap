import { type QueryClient, type QueryKey, replaceEqualDeep } from '@tanstack/react-query'

import { isSupportedChain } from '@cowprotocol/cow-sdk'

import { isOrderClosed } from '../api/isOrderClosed'
import { getOpenOrder, getOpenOrders, type OpenOrder, type OpenOrdersQuery } from '../api/openOrders'
import { mergeCheckedOrders } from '../lib/chainOrders'
import { getClosedOrFilledOrders } from '../lib/getClosedOrFilledOrders'
import { getUnlistedPostedOrders, keepPostedOrders } from '../lib/postedOrder'

const MAX_ORDERS_PER_REFRESH = 5

export type OnClosedOrFilled = (closedOrFilled: OpenOrder[], latest: OpenOrder[]) => void

export interface OpenOrdersLoader {
  loadAll(queryClient: QueryClient, onClosedOrFilled: OnClosedOrFilled): Promise<OpenOrder[]>
  refreshKnown(queryClient: QueryClient, onClosedOrFilled: OnClosedOrFilled): void
}

export function createOpenOrdersLoader(query: OpenOrdersQuery, queryKey: QueryKey): OpenOrdersLoader {
  const runningUids = new Set<string>()
  const checkedAt = new Map<string, number>()

  function getKnownOrders(queryClient: QueryClient): OpenOrder[] {
    return queryClient.getQueryData<OpenOrder[]>(queryKey) ?? []
  }

  async function refreshOrder(
    queryClient: QueryClient,
    order: OpenOrder,
    onClosedOrFilled: OnClosedOrFilled,
  ): Promise<void> {
    const { uid, chainId } = order

    if (!isSupportedChain(chainId)) return

    const startedAt = Date.now()
    const latest = await getOpenOrder(chainId, order, query.tokens)
    const orders = getKnownOrders(queryClient)
    const known = orders.find((item) => item.uid === uid)

    if (!known || !areOrdersEqual(order, known)) return

    checkedAt.set(uid, startedAt)

    if (latest && areOrdersEqual(order, latest)) return

    queryClient.setQueryData<OpenOrder[]>(
      queryKey,
      orders.flatMap((item) => (item.uid === uid ? (latest ?? []) : item)),
      { updatedAt: queryClient.getQueryState(queryKey)?.dataUpdatedAt },
    )
    reportClosedOrFilled([order], latest ? [latest] : [], onClosedOrFilled)
  }

  return {
    loadAll: async (queryClient, onClosedOrFilled) => {
      const startedAt = Date.now()
      const loaded = await getOpenOrders(query, () => getKnownOrders(queryClient))
      const closedUids = await loadClosedPostedUids(getKnownOrders(queryClient), loaded)
      const known = getKnownOrders(queryClient)
      const latest = mergeCheckedOrders(loaded, known, ({ uid }) => (checkedAt.get(uid) ?? 0) >= startedAt)
      const orders = keepPostedOrders(known, latest, closedUids, Date.now())

      reportClosedOrFilled(known, orders, onClosedOrFilled)

      return orders
    },
    refreshKnown: (queryClient, onClosedOrFilled) => {
      getKnownOrders(queryClient)
        .filter(({ type, twapSchedule }) => type !== 'twap' || twapSchedule)
        .slice(0, MAX_ORDERS_PER_REFRESH)
        .filter(({ uid }) => !runningUids.has(uid))
        .forEach((order) => {
          runningUids.add(order.uid)
          void refreshOrder(queryClient, order, onClosedOrFilled)
            .catch(() => undefined)
            .finally(() => runningUids.delete(order.uid))
        })
    },
  }
}

function areOrdersEqual(a: OpenOrder, b: OpenOrder): boolean {
  return replaceEqualDeep(a, b) === a
}

async function loadClosedPostedUids(known: OpenOrder[], loaded: OpenOrder[]): Promise<string[]> {
  const uids = await Promise.all(
    getUnlistedPostedOrders(known, loaded, Date.now()).map(async ({ uid, chainId }) =>
      isSupportedChain(chainId) && (await isOrderClosed(uid, chainId)) ? [uid] : [],
    ),
  )

  return uids.flat()
}

function reportClosedOrFilled(known: OpenOrder[], latest: OpenOrder[], onClosedOrFilled: OnClosedOrFilled): void {
  const orders = getClosedOrFilledOrders(known, latest)

  if (orders.length) onClosedOrFilled(orders, latest)
}
