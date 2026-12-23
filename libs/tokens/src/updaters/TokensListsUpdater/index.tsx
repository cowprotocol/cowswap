import { useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, useEffect } from 'react'

import { ChainInfo, SupportedChainId } from '@cowprotocol/cow-sdk'

import useSWR, { SWRConfiguration } from 'swr'

import { getFulfilledResults, getIsTimeToUpdate, TOKENS_LISTS_UPDATER_INTERVAL } from './helpers'

import { fetchTokenList } from '../../services/fetchTokenList'
import { environmentAtom, updateEnvironmentAtom } from '../../state/environmentAtom'
import {
  beginListRefreshAtom,
  lastUpdateTimeAtom,
  updateLastUpdateTimeAtom,
  upsertListsAtom,
} from '../../state/tokenLists/tokenListsActionsAtom'
import { allListsSourcesAtom, tokenListsUpdatingAtom } from '../../state/tokenLists/tokenListsStateAtom'
import { ListState } from '../../types'

const LAST_UPDATE_TIME_DEFAULT = 0

const swrOptions: SWRConfiguration = {
  refreshInterval: TOKENS_LISTS_UPDATER_INTERVAL,
  revalidateOnFocus: false,
}

interface TokensListsUpdaterProps {
  chainId: SupportedChainId
  enableLpTokensByDefault: boolean
  isYieldEnabled: boolean
  bridgeNetworkInfo: ChainInfo[] | undefined
}

// TODO: Break down this large function into smaller functions
export function TokensListsUpdater({
  chainId: currentChainId,
  enableLpTokensByDefault,
  isYieldEnabled,
  bridgeNetworkInfo,
}: TokensListsUpdaterProps): ReactNode {
  const { chainId } = useAtomValue(environmentAtom)
  const setEnvironment = useSetAtom(updateEnvironmentAtom)
  const allTokensLists = useAtomValue(allListsSourcesAtom)
  const lastUpdateTimeState = useAtomValue(lastUpdateTimeAtom)
  const updateLastUpdateTime = useSetAtom(updateLastUpdateTimeAtom)

  const setTokenListsUpdating = useSetAtom(tokenListsUpdatingAtom)
  const upsertLists = useSetAtom(upsertListsAtom)
  const beginListRefresh = useSetAtom(beginListRefreshAtom)

  useEffect(() => {
    setEnvironment({
      chainId: currentChainId,
      enableLpTokensByDefault,
      isYieldEnabled,
      bridgeNetworkInfo,
    })
  }, [setEnvironment, currentChainId, enableLpTokensByDefault, isYieldEnabled, bridgeNetworkInfo])

  useEffect(() => {
    updateLastUpdateTime(chainId, 0)
  }, [chainId, updateLastUpdateTime])

  // Fetch tokens lists once in 6 hours
  const { isLoading } = useSWR<ListState[] | null>(
    ['TokensListsUpdater', allTokensLists, chainId, lastUpdateTimeState[chainId]],
    async () => {
      if (!getIsTimeToUpdate(lastUpdateTimeState[chainId] || LAST_UPDATE_TIME_DEFAULT)) return null

      const request = beginListRefresh(chainId)
      const lists = getFulfilledResults(await Promise.allSettled(allTokensLists.map(fetchTokenList)))
      await upsertLists(chainId, lists, false, { sources: allTokensLists, request })
      return lists
    },
    swrOptions,
  )

  useEffect(() => {
    setTokenListsUpdating(isLoading)
  }, [isLoading, setTokenListsUpdating])

  return null
}
