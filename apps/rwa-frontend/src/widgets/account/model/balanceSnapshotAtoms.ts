import { atom } from 'jotai'

import { areAddressesEqual, getAddressKey, type SupportedChainId } from '@cowprotocol/cow-sdk'

import { atomFamily } from 'jotai-family'
import { atomWithQuery, queryClientAtom } from 'jotai-tanstack-query'

import { loadChainBalanceSnapshot } from './loadChainBalances'

import { tokenListQueryOptions } from '@/entities/asset'
import { readTokenBalances, RWA_QUERY_KEY_ROOT } from '@/shared/api'

export interface FilledOrder {
  owner: string
  uid: string
  chainId: SupportedChainId
  sellToken: string
  buyToken: string
  executedBuyAmount: string
  /** ms */
  until: number
}

export interface TradedBalances {
  block: bigint
  addresses: string[]
}

interface ChainBalancesParams {
  owner: string
  chainId: number
}

interface ChainsBalancesParams {
  owner: string
  chainIds: number[]
}

/** Filled orders whose balances are not read yet */
export const filledOrdersAtom = atom<FilledOrder[]>([])

export function getAwaitedFillsQueryKey(owner: string): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'awaited-fills', getAddressKey(owner)]
}

export function getBalancesQueryKey(owner: string): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'balances', getAddressKey(owner)]
}

export function getChainBalancesQueryKey(owner: string, chainId: number): readonly unknown[] {
  return [...getBalancesQueryKey(owner), chainId]
}

export function getTradedBalancesQueryKey(owner: string, chainId: number): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'traded-balances', getAddressKey(owner), chainId]
}

export const awaitedFillsQueryAtomFamily = atomFamily(
  (owner: string) =>
    atomWithQuery(() => ({
      queryKey: getAwaitedFillsQueryKey(owner),
      queryFn: (): string[] => [],
      initialData: [],
      enabled: false,
      staleTime: Infinity,
    })),
  areAddressesEqual,
)

/** Loaded on every mount, never polled: `refetchQueries` with `getBalancesQueryKey` refreshes them */
export const chainBalancesQueryAtomFamily = atomFamily(
  ({ owner, chainId }: ChainBalancesParams) =>
    atomWithQuery((get) => {
      const queryClient = get(queryClientAtom)

      return {
        queryKey: getChainBalancesQueryKey(owner, chainId),
        // Options that depend on the token list make jotai-tanstack-query resubscribe when it loads, and the
        // observer gap cancels the in-flight load (its signal is consumed), opening a second watcher session
        queryFn: async ({ signal }) => {
          const tokenList = await queryClient.ensureQueryData(tokenListQueryOptions())

          const balances = await loadChainBalanceSnapshot(chainId, owner, tokenList, signal)
          const traded = queryClient.getQueryData<TradedBalances>(getTradedBalancesQueryKey(owner, chainId))

          if (!traded) return balances

          const tradedBalances = await readTokenBalances(chainId, owner, traded.addresses, traded.block).catch(
            () => ({}),
          )

          return { ...balances, ...tradedBalances }
        },
        staleTime: 0,
        gcTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      }
    }),
  (a, b) => areAddressesEqual(a.owner, b.owner) && a.chainId === b.chainId,
)

/** Results in `chainIds` order */
export const chainsBalancesQueryAtomFamily = atomFamily(
  ({ owner, chainIds }: ChainsBalancesParams) =>
    atom((get) => chainIds.map((chainId) => get(chainBalancesQueryAtomFamily({ owner, chainId })))),
  (a, b) => areAddressesEqual(a.owner, b.owner) && a.chainIds.join() === b.chainIds.join(),
)
