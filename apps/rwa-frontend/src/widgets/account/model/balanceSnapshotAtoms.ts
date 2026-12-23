import { atom } from 'jotai'

import { areAddressesEqual, getAddressKey, type SupportedChainId } from '@cowprotocol/cow-sdk'

import { atomFamily } from 'jotai-family'
import { atomWithQuery, queryClientAtom } from 'jotai-tanstack-query'

import { loadChainBalanceSnapshot } from './loadChainBalances'

import { tokenListQueryOptions } from '@/entities/asset'
import { RWA_QUERY_KEY_ROOT } from '@/shared/api'

export interface FilledOrder {
  uid: string
  chainId: SupportedChainId
}

interface ChainBalancesParams {
  owner: string
  chainId: number
}

interface ChainsBalancesParams {
  owner: string
  chainIds: number[]
}

/** Filled orders of the open asset whose balances are not read yet */
export const filledOrdersAtom = atom<FilledOrder[]>([])

export function getBalancesQueryKey(owner: string): readonly unknown[] {
  return [RWA_QUERY_KEY_ROOT, 'balances', getAddressKey(owner)]
}

/** Loaded on every mount, never polled: `refetchQueries` with `getBalancesQueryKey` refreshes them */
export const chainBalancesQueryAtomFamily = atomFamily(
  ({ owner, chainId }: ChainBalancesParams) =>
    atomWithQuery((get) => {
      const queryClient = get(queryClientAtom)

      return {
        queryKey: [...getBalancesQueryKey(owner), chainId],
        // Options that depend on the token list make jotai-tanstack-query resubscribe when it loads, and the
        // observer gap cancels the in-flight load (its signal is consumed), opening a second watcher session
        queryFn: async ({ signal }) => {
          const tokenList = await queryClient.ensureQueryData(tokenListQueryOptions())

          return loadChainBalanceSnapshot(chainId, owner, tokenList, signal)
        },
        staleTime: 0,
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
