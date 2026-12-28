import { atom, type Setter } from 'jotai'

import type { QueryClient } from '@tanstack/react-query'

import {
  areAddressesEqual,
  type EnrichedOrder,
  EVM_NATIVE_CURRENCY_ADDRESS,
  getAddressKey,
  isSupportedChain,
  OrderStatus,
  type SupportedChainId,
} from '@cowprotocol/cow-sdk'

import { AWAIT_ORDER_MS, AWAITED_ORDER_REFRESH_INTERVAL_MS } from './awaitedOrders'
import {
  filledOrdersAtom,
  getAwaitedFillsQueryKey,
  getBalancesQueryKey,
  getChainBalancesQueryKey,
  getTradedBalancesQueryKey,
  type TradedBalances,
} from './balanceSnapshotAtoms'
import { addFilledActivity, type FilledOrderParams } from './filledActivityRows'
import { knownBalancesAtom } from './knownBalancesAtom'

import { getLastTradeBlock } from '../api/tradeBlock'
import { getFilledFraction } from '../lib/filledFraction'
import { updateKnownBalances } from '../lib/knownBalances'
import { pollUntil } from '../lib/pollUntil'

import type { OpenOrder } from '../api/openOrders'
import type { FilledOrderData } from '../lib/filledActivity'

import { type BalancesMap, orderBookApi, readTokenBalances, RWA_QUERY_KEY_ROOT } from '@/shared/api'

const claimedFillsAtom = atom<string[]>([])

const claimFillAtom = atom(null, (get, set, fill: string): boolean => {
  const claimed = get(claimedFillsAtom)

  if (claimed.includes(fill)) return false

  set(claimedFillsAtom, [...claimed, fill])

  return true
})

export async function awaitFilledBalances(
  queryClient: QueryClient,
  set: Setter,
  params: FilledOrderParams,
  chainId: SupportedChainId,
  order: FilledOrderData,
): Promise<void> {
  const awaitedKey = getAwaitedFillsQueryKey(params.owner)

  queryClient.setQueryData<string[]>(awaitedKey, (uids = []) => [...uids, order.uid])
  await updateTradedBalances(queryClient, set, params, chainId, order)
  queryClient.setQueryData<string[]>(awaitedKey, (uids = []) => removeFirst(uids, order.uid))
}

export function claimFill(
  set: Setter,
  { uid, executedBuyAmount }: Pick<FilledOrderData, 'uid' | 'executedBuyAmount'>,
): boolean {
  return set(claimFillAtom, `${uid}:${executedBuyAmount}`)
}

export function trackClosedOrders(
  queryClient: QueryClient,
  set: Setter,
  params: FilledOrderParams,
  closed: OpenOrder[],
): void {
  const activityKey = [RWA_QUERY_KEY_ROOT, 'activity', getAddressKey(params.owner)]

  void queryClient.invalidateQueries({ queryKey: activityKey }, { cancelRefetch: false })
  closed.forEach((order) => void trackClosedOrder(queryClient, set, params, order))
}

async function loadOrder({ uid, chainId, type }: OpenOrder): Promise<EnrichedOrder | null> {
  if (type === 'twap' || !isSupportedChain(chainId)) return null

  return orderBookApi.getOrder(uid, { chainId }).catch(() => null)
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
  set: Setter,
  params: FilledOrderParams,
  closed: OpenOrder,
): Promise<void> {
  const { uid, chainId, filledFraction, counterToken } = closed
  const order = await loadOrder(closed)

  if (!order || !isSupportedChain(chainId)) {
    refreshBalances(queryClient, params.owner)
    return
  }

  if (getFilledFraction(order) <= filledFraction || !claimFill(set, order)) return

  void addFilledActivity(queryClient, params, { chainId, order, counterToken })

  const balancesKey = getChainBalancesQueryKey(params.owner, chainId)
  const areBalancesShown = queryClient.getQueryCache().find({ queryKey: balancesKey })?.isActive()

  if (order.status !== OrderStatus.FULFILLED) {
    if (areBalancesShown) await updateTradedBalances(queryClient, set, params, chainId, order)
    return
  }

  if (!areBalancesShown) {
    const { sellToken, buyToken, executedBuyAmount } = order
    const until = Date.now() + AWAIT_ORDER_MS
    set(filledOrdersAtom, (orders) => [
      ...orders,
      { owner: params.owner, uid, chainId, sellToken, buyToken, executedBuyAmount, until },
    ])
  }

  await awaitFilledBalances(queryClient, set, params, chainId, order)
}

async function updateTradedBalances(
  queryClient: QueryClient,
  set: Setter,
  { owner }: FilledOrderParams,
  chainId: SupportedChainId,
  order: FilledOrderData,
): Promise<void> {
  const balancesKey = getChainBalancesQueryKey(owner, chainId)
  const addresses = [order.sellToken, order.buyToken].filter(
    (address) => !areAddressesEqual(address, EVM_NATIVE_CURRENCY_ADDRESS),
  )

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
    set(knownBalancesAtom, (known) => updateKnownBalances(known, owner, chainId, traded.balances))
  } else {
    refreshBalances(queryClient, owner)
  }
}
