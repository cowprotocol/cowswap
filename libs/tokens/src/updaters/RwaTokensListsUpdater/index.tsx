import { useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, useMemo } from 'react'

import { normalizeError } from '@cowprotocol/common-utils'

import useSWR, { SWRConfiguration } from 'swr'

import { getMissingRwaLists } from './getMissingRwaLists'

import { fetchTokenList } from '../../services/fetchTokenList'
import { upsertListsAtom } from '../../state/tokenLists/tokenListsActionsAtom'
import { listsStatesByChainAtom } from '../../state/tokenLists/tokenListsStateAtom'

const swrOptions: SWRConfiguration = {
  revalidateOnFocus: false,
  revalidateIfStale: false,
}

/**
 * Cross-chain swaps can buy RWA tokens on chains a user has never opened, so their metadata must
 * be loaded independently of the current chain's list updater.
 */
export function RwaTokensListsUpdater(): ReactNode {
  const listsStatesByChain = useAtomValue(listsStatesByChainAtom)
  const upsertLists = useSetAtom(upsertListsAtom)
  const missingLists = useMemo(() => getMissingRwaLists(listsStatesByChain), [listsStatesByChain])

  useSWR(
    missingLists.length ? ['RwaTokensListsUpdater', missingLists] : null,
    async () => {
      // Each chain gets a write attempt even if another fails. SWR retries both fetch and persistence errors.
      const results = await Promise.allSettled(
        missingLists.map(async ({ chainId, list }) => {
          const state = await fetchTokenList(list)
          await upsertLists(chainId, [state])
        }),
      )
      const rejected = results.find((result) => result.status === 'rejected')
      if (rejected) throw normalizeError(rejected.reason)
      return true
    },
    swrOptions,
  )

  return null
}
