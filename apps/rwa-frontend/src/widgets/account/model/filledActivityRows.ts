import { type Atom, atom } from 'jotai'

import type { QueryClient } from '@tanstack/react-query'

import { areAddressesEqual, getAddressKey } from '@cowprotocol/cow-sdk'

import { atomFamily } from 'jotai-family'
import { atomWithQuery } from 'jotai-tanstack-query'

import { AWAIT_ORDER_MS } from './awaitedOrders'
import { awaitedFillsQueryAtomFamily } from './balanceSnapshotAtoms'

import { type FilledOrderData, toFilledActivity } from '../lib/filledActivity'
import { findAssetToken, resolveCounterTokens } from '../lib/tradeLeg'

import type { Activity } from '../api/activity'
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
      queryFn: (): Activity[] => [],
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
  const now = Date.now()
  const item = toFilledActivity(chainId, order, tokens, now, now + AWAIT_ORDER_MS)

  if (!item) return

  const isKnown = !!counterToken && areAddressesEqual(counterToken.address, item.counterTokenAddress)
  const add = (added: Activity): void =>
    void queryClient.setQueryData<Activity[]>(getFilledActivityQueryKey(owner), (filled = []) => [
      added,
      ...filled.filter(({ id }) => id !== added.id),
    ])

  if (isKnown) {
    add({ ...item, counterToken })
    return
  }

  const [resolved] = await resolveCounterTokens(chainId, [item])
  add(resolved)
}

export function createIsAwaitingFillAtom(owner: string | undefined, tokens: RwaTokenSummary[]): Atom<boolean> {
  return atom((get) => {
    if (!owner) return false

    const awaited = get(awaitedFillsQueryAtomFamily(owner)).data

    return get(filledActivityQueryAtomFamily(owner)).data.some(
      ({ assetToken, orderUid }) =>
        !!orderUid && awaited.includes(orderUid) && !!findAssetToken(tokens, assetToken.chainId, assetToken.address),
    )
  })
}

function getFilledActivityQueryKey(owner: string): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'filled-activity', getAddressKey(owner)]
}
