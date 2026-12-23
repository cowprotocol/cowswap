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
      // Persist only after the whole fetch batch settles: a partial write changes the missing-list SWR key.
      const results = await Promise.allSettled(
        missingLists.map(async ({ chainId, list }) => ({ chainId, state: await fetchTokenList(list) })),
      )
      let failure: Error | undefined
      for (const result of results) {
        if (result.status === 'rejected') {
          failure ??= normalizeError(result.reason)
          continue
        }
        try {
          const { chainId, state } = result.value
          await upsertLists(chainId, [state], false, { onlyMissing: true })
        } catch (err: unknown) {
          const error = normalizeError(err)
          failure ??= error
        }
      }
      if (failure) throw failure
      return true
    },
    swrOptions,
  )

  return null
}
