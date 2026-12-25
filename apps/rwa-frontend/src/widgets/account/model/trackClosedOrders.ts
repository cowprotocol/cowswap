import type { QueryClient } from '@tanstack/react-query'

import { getAddressKey, isSupportedChain, OrderStatus, type SupportedChainId } from '@cowprotocol/cow-sdk'

import { AWAIT_ORDER_MS, AWAITED_ORDER_REFRESH_INTERVAL_MS } from './awaitedOrders'
import {
  getAwaitedFillsQueryKey,
  getBalancesQueryKey,
  getChainBalancesQueryKey,
  getTradedBalancesQueryKey,
  type TradedBalances,
} from './balanceSnapshotAtoms'
import { addFilledActivity, type FilledOrderParams } from './filledActivityRows'

import { getLastTradeBlock } from '../api/tradeBlock'
import { getFilledFraction } from '../lib/filledFraction'
import { pollUntil } from '../lib/pollUntil'
import { findAssetToken } from '../lib/tradeLeg'

import type { OpenOrder } from '../api/openOrders'
import type { FilledOrderData } from '../lib/filledActivity'

import { type BalancesMap, orderBookApi, readTokenBalances, RWA_QUERY_KEY_ROOT } from '@/shared/api'

export async function awaitFilledBalances(
  queryClient: QueryClient,
  params: FilledOrderParams,
  chainId: SupportedChainId,
  order: FilledOrderData,
): Promise<void> {
  const awaitedKey = getAwaitedFillsQueryKey(params.owner)

  queryClient.setQueryData<string[]>(awaitedKey, (uids = []) => [...uids, order.uid])
  await updateTradedBalances(queryClient, params, chainId, order)
  queryClient.setQueryData<string[]>(awaitedKey, (uids = []) => removeFirst(uids, order.uid))
}

export function trackClosedOrders(queryClient: QueryClient, params: FilledOrderParams, closed: OpenOrder[]): void {
  const activityKey = [RWA_QUERY_KEY_ROOT, 'activity', getAddressKey(params.owner)]

  void queryClient.invalidateQueries({ queryKey: activityKey }, { cancelRefetch: false })
  closed.forEach((order) => void trackClosedOrder(queryClient, params, order))
}

function mergeTradedBalances(known: TradedBalances | undefined, traded: TradedBalances): TradedBalances {
  if (!known) return traded

  return {
    block: known.block > traded.block ? known.block : traded.block,
    addresses: [...new Set([...known.addresses, ...traded.addresses].map(getAddressKey))],
  }
}

function refreshBalances(queryClient: QueryClient, owner: string): void {
  void queryClient.invalidateQueries({ queryKey: getBalancesQueryKey(owner) }, { cancelRefetch: false })
}

function removeFirst(items: string[], item: string): string[] {
  const index = items.indexOf(item)

  return items.filter((_, i) => i !== index)
}

async function trackClosedOrder(
  queryClient: QueryClient,
  params: FilledOrderParams,
  { uid, chainId, type, filledFraction, counterToken }: OpenOrder,
): Promise<void> {
  const order =
    type !== 'twap' && isSupportedChain(chainId)
      ? await orderBookApi.getOrder(uid, { chainId }).catch(() => null)
      : null

  if (!order || !isSupportedChain(chainId)) {
    refreshBalances(queryClient, params.owner)
    return
  }

  if (getFilledFraction(order) <= filledFraction) return

  void addFilledActivity(queryClient, params, { chainId, order, counterToken })

  const balancesKey = getChainBalancesQueryKey(params.owner, chainId)
  const areBalancesShown = queryClient.getQueryCache().find({ queryKey: balancesKey })?.isActive()

  if (!areBalancesShown) return

  const updateBalances = order.status === OrderStatus.FULFILLED ? awaitFilledBalances : updateTradedBalances

  await updateBalances(queryClient, params, chainId, order)
}

async function updateTradedBalances(
  queryClient: QueryClient,
  { owner, tokens }: FilledOrderParams,
  chainId: SupportedChainId,
  order: FilledOrderData,
): Promise<void> {
  const balancesKey = getChainBalancesQueryKey(owner, chainId)
  const addresses = [order.sellToken, order.buyToken].filter((address) => findAssetToken(tokens, chainId, address))

  const traded = await pollUntil(
    async () => {
      const block = await getLastTradeBlock(chainId, order.uid, order.executedBuyAmount)

      return { block, balances: await readTokenBalances(chainId, owner, addresses, block) }
    },
    { intervalMs: AWAITED_ORDER_REFRESH_INTERVAL_MS, until: Date.now() + AWAIT_ORDER_MS },
  )

  if (traded) {
    queryClient.setQueryData<TradedBalances>(getTradedBalancesQueryKey(owner, chainId), (known) =>
      mergeTradedBalances(known, { block: traded.block, addresses }),
    )
    queryClient.setQueryData<BalancesMap>(balancesKey, (balances) => balances && { ...balances, ...traded.balances }, {
      updatedAt: queryClient.getQueryState(balancesKey)?.dataUpdatedAt,
    })
  } else {
    refreshBalances(queryClient, owner)
  }
}
