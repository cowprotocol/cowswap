import { type QueryClient, type QueryKey, replaceEqualDeep } from '@tanstack/react-query'

import type { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getChainOpenOrders, getOpenOrders, type OpenOrder, type OpenOrdersQuery } from '../api/openOrders'
import { getChainOrders, replaceChainOrders } from '../lib/chainOrders'
import { getClosedOrFilledOrders } from '../lib/getClosedOrFilledOrders'
import { keepPostedOrders } from '../lib/postedOrder'
import { getSupportedChainIds } from '../lib/tradeLeg'

export interface OpenOrdersLoader {
  loadAll(queryClient: QueryClient): Promise<OpenOrder[]>
  refreshKnown(queryClient: QueryClient): void
}

export function createOpenOrdersLoader(
  query: OpenOrdersQuery,
  queryKey: QueryKey,
  onClosedOrFilled: (queryClient: QueryClient, orders: OpenOrder[]) => void,
): OpenOrdersLoader {
  const runningChainIds = new Set<number>()
  const refreshStartedAt = new Map<number, number>()

  function getKnownOrders(queryClient: QueryClient): OpenOrder[] {
    return queryClient.getQueryData<OpenOrder[]>(queryKey) ?? []
  }

  async function refreshChain(queryClient: QueryClient, chainId: SupportedChainId): Promise<void> {
    const startedAt = Date.now()
    const knownChainOrders = getChainOrders(getKnownOrders(queryClient), chainId)
    const loaded = await getChainOpenOrders(chainId, query, () => getKnownOrders(queryClient))
    const chainOrders = keepPostedOrders(knownChainOrders, loaded, Date.now())
    const state = queryClient.getQueryState<OpenOrder[]>(queryKey)

    if (!state?.data || !areOrdersEqual(knownChainOrders, getChainOrders(state.data, chainId))) return

    refreshStartedAt.set(chainId, startedAt)

    if (areOrdersEqual(knownChainOrders, chainOrders)) return

    queryClient.setQueryData(queryKey, replaceChainOrders(state.data, chainId, chainOrders), {
      updatedAt: state.dataUpdatedAt,
    })
    reportClosedOrFilled(queryClient, knownChainOrders, chainOrders)
  }

  function reportClosedOrFilled(queryClient: QueryClient, known: OpenOrder[], latest: OpenOrder[]): void {
    const orders = getClosedOrFilledOrders(known, latest)

    if (orders.length) onClosedOrFilled(queryClient, orders)
  }

  return {
    loadAll: async (queryClient) => {
      const startedAt = Date.now()
      const loaded = await getOpenOrders(query, () => getKnownOrders(queryClient))
      const known = getKnownOrders(queryClient)
      const refreshed = [...refreshStartedAt]
        .filter(([, refreshedAt]) => refreshedAt >= startedAt)
        .reduce((result, [chainId]) => replaceChainOrders(result, chainId, getChainOrders(known, chainId)), loaded)

      const orders = keepPostedOrders(known, refreshed, Date.now())

      reportClosedOrFilled(queryClient, known, orders)

      return orders
    },
    refreshKnown: (queryClient) => {
      const known = getKnownOrders(queryClient)

      getSupportedChainIds(query.tokens)
        .filter((chainId) => !runningChainIds.has(chainId) && getChainOrders(known, chainId).length)
        .forEach((chainId) => {
          runningChainIds.add(chainId)
          void refreshChain(queryClient, chainId)
            .catch(() => undefined)
            .finally(() => runningChainIds.delete(chainId))
        })
    },
  }
}

function areOrdersEqual(a: OpenOrder[], b: OpenOrder[]): boolean {
  return replaceEqualDeep(a, b) === a
}
