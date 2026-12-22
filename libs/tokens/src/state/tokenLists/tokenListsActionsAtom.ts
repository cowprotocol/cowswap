import { atom } from 'jotai'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import {
  dropRepinnedDuplicates,
  listsEnabledStateAtom,
  listsStatesByChainAtom,
  listsStatesMapAtom,
  userAddedListsSourcesAtom,
} from './tokenListsStateAtom'

import { isRwaTokenListSource } from '../../const/tokensLists'
import { ListState } from '../../types'
import { environmentAtom } from '../environmentAtom'

export const upsertListsAtom = atom(
  null,
  async (get, set, chainId: SupportedChainId, listsStates: ListState[], restoreDeleted = false) => {
    const globalState = await get(listsStatesByChainAtom)
    const chainState = globalState[chainId]

    const update = listsStates.reduce<{ [listId: string]: ListState }>((acc, list) => {
      const listState = chainState?.[list.source]
      if (listState === 'deleted' && !restoreDeleted) return acc
      const defaultEnabledState = listState === 'deleted' ? true : listState?.isEnabled

      acc[list.source] = {
        ...list,
        isEnabled: typeof list.isEnabled === 'boolean' ? list.isEnabled : defaultEnabledState,
      }

      return acc
    }, {})

    // `listsStates` is what the app currently ships for this chain, so this is the one moment we can
    // tell a re-pinned leftover from a live list and drop it from storage for good.
    set(listsStatesByChainAtom, {
      ...globalState,
      [chainId]: dropRepinnedDuplicates({ ...chainState, ...update }, listsStates),
    })
  },
)
export const addListAtom = atom(null, (get, set, state: ListState) => {
  const { chainId, widgetAppCode } = get(environmentAtom)
  const userAddedTokenLists = get(userAddedListsSourcesAtom)
  const userAddedTokenListsForChain = userAddedTokenLists[chainId] || []

  state.isEnabled = true

  if (widgetAppCode) {
    state.widgetAppCode = widgetAppCode
  }

  set(userAddedListsSourcesAtom, {
    ...userAddedTokenLists,
    [chainId]: userAddedTokenListsForChain.concat({
      widgetAppCode: state.widgetAppCode,
      priority: state.priority,
      source: state.source,
    }),
  })

  return set(upsertListsAtom, chainId, [state], true)
})

export const removeListAtom = atom(null, async (get, set, source: string) => {
  const { chainId } = get(environmentAtom)
  const userAddedTokenLists = get(userAddedListsSourcesAtom)
  const userAddedTokenListsForChain = userAddedTokenLists[chainId] || []

  set(userAddedListsSourcesAtom, {
    ...userAddedTokenLists,
    [chainId]: userAddedTokenListsForChain.filter((item) => item.source !== source),
  })

  const stateCopy = { ...(await get(listsStatesByChainAtom)) }

  const networkState = stateCopy[chainId]

  if (networkState) {
    const listState = networkState[source]

    // RWA lists back the consent fallback in `rwaTokensAtom`, and a deleted entry keeps no tokens
    networkState[source] =
      isRwaTokenListSource(source) && listState && listState !== 'deleted'
        ? { ...listState, isEnabled: false }
        : 'deleted'
  }

  set(listsStatesByChainAtom, stateCopy)
})

export const toggleListAtom = atom(null, async (get, set, source: string) => {
  const { chainId } = get(environmentAtom)
  const listsEnabledState = await get(listsEnabledStateAtom)
  const states = await get(listsStatesMapAtom)

  if (!states[source]) return

  const list = { ...states[source] }

  list.isEnabled = !listsEnabledState[source]

  set(upsertListsAtom, chainId, [list])
})
