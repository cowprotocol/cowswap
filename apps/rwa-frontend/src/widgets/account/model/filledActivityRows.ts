import { type Atom, atom } from 'jotai'

import type { QueryClient } from '@tanstack/react-query'

import { areAddressesEqual, getAddressKey } from '@cowprotocol/cow-sdk'

import { atomFamily } from 'jotai-family'
import { atomWithQuery } from 'jotai-tanstack-query'

import { AWAIT_ORDER_MS } from './awaitedOrders'
import { awaitedFillsQueryAtomFamily } from './balanceSnapshotAtoms'

import { type FilledOrderData, type FilledTrade, toFilledActivity } from '../lib/filledActivity'
import { findAssetToken, resolveCounterTokens } from '../lib/tradeLeg'

import type { RwaTokenSummary } from '@/entities/asset'

import { RWA_QUERY_KEY_ROOT, type TokenMetadata } from '@/shared/api'

export interface FilledOrderParams {
  owner: string
  tokens: RwaTokenSummary[]
}

interface FilledOrderInfo {
  chainId: number
  order: FilledOrderData
  counterToken: TokenMetadata | null | undefined
}

export const filledActivityQueryAtomFamily = atomFamily(
  (owner: string) =>
    atomWithQuery(() => ({
      queryKey: getFilledActivityQueryKey(owner),
      queryFn: (): FilledTrade[] => [],
      initialData: [],
      enabled: false,
      staleTime: Infinity,
    })),
  areAddressesEqual,
)

export async function addFilledActivity(
  queryClient: QueryClient,
  { owner, tokens }: FilledOrderParams,
  { chainId, order, counterToken }: FilledOrderInfo,
): Promise<void> {
  const filledAt = Date.now()
  const trade: FilledTrade = {
    chainId,
    order,
    tradedTokens: counterToken ? [counterToken] : [],
    filledAt,
    until: filledAt + AWAIT_ORDER_MS,
  }
  const item = toFilledActivity(trade, tokens)

  if (!item) return

  const [{ assetToken, counterToken: counter }] = item.counterToken
    ? [item]
    : await resolveCounterTokens(chainId, [item])
  const added = { ...trade, tradedTokens: counter ? [assetToken, counter] : [assetToken] }

  queryClient.setQueryData<FilledTrade[]>(getFilledActivityQueryKey(owner), (filled = []) => [
    added,
    ...filled.filter((known) => known.order.uid !== order.uid),
  ])
}

export function createIsAwaitingFillAtom(owner: string | undefined, tokens: RwaTokenSummary[]): Atom<boolean> {
  return atom((get) => {
    if (!owner) return false

    const awaited = get(awaitedFillsQueryAtomFamily(owner)).data

    return get(filledActivityQueryAtomFamily(owner)).data.some(
      ({ chainId, order }) =>
        awaited.includes(order.uid) &&
        [order.sellToken, order.buyToken].some((address) => findAssetToken(tokens, chainId, address)),
    )
  })
}

function getFilledActivityQueryKey(owner: string): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'filled-activity', getAddressKey(owner)]
}
