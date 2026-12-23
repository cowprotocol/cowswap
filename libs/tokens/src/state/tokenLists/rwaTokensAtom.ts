import { atom } from 'jotai'

import { getTokenId, SupportedChainId, TokenId } from '@cowprotocol/cow-sdk'

import {
  dropRepinnedDuplicates,
  getListRegistrationKey,
  listsStatesByChainAtom,
  userAddedListsSourcesAtom,
} from './tokenListsStateAtom'

import { DEFAULT_TOKENS_LISTS, isRwaTokenListSource } from '../../const/tokensLists'
import { ListSourceConfig, ListState, StoredListState } from '../../types'
import { getSourceAsKey } from '../../utils/getSourceAsKey'
import { environmentAtom } from '../environmentAtom'

export type RwaToken = ListState['list']['tokens'][number]

/**
 * Tokens of the RWA lists on every chain, by token id.
 * Not limited to the current chain: a cross-chain swap buys a token on the destination chain.
 * Built from stored lists rather than `listsStatesMapAtom`, which drops the lists a widget integrator
 * has not selected: RWA rules must still apply to those tokens.
 */
export const rwaTokensAtom = atom(async (get): Promise<Map<TokenId, RwaToken>> => {
  const { widgetAppCode } = get(environmentAtom)
  const registrations = get(userAddedListsSourcesAtom)
  const listsStatesByChain = await get(listsStatesByChainAtom)
  const tokens = new Map<TokenId, RwaToken>()

  for (const [chainId, chainListsStates] of Object.entries(listsStatesByChain)) {
    if (!chainListsStates) continue

    const network = Number(chainId) as SupportedChainId
    const states = collectChainRwaLists(
      chainListsStates,
      DEFAULT_TOKENS_LISTS[network] || [],
      registrations[network] || [],
      widgetAppCode,
    )
    for (const state of states) {
      for (const token of state.list.tokens) {
        const id = getTokenId({ chainId: token.chainId, address: token.address })
        if (!state.widgetAppCode || !tokens.has(id)) tokens.set(id, token)
      }
    }
  }

  return tokens
})

function collectChainRwaLists(
  chainListsStates: Record<string, StoredListState | 'deleted'>,
  shipped: readonly ListSourceConfig[],
  registrations: ListSourceConfig[],
  widgetAppCode: string | undefined,
): StoredListState[] {
  const states = Object.values(dropRepinnedDuplicates(chainListsStates, shipped))
  const registeredKeys = new Set(registrations.map((list) => getListRegistrationKey(list.source, list.widgetAppCode)))
  const globalSources = new Set(
    states.flatMap((state) => (state !== 'deleted' && !state.widgetAppCode ? [getSourceAsKey(state.source)] : [])),
  )

  return states.filter((state): state is StoredListState => {
    if (state === 'deleted' || !isRwaTokenListSource(state.source)) return false
    // A live list in the current widget may supply selectable RWA tokens not in the standalone snapshot.
    // Only inactive widget snapshots defer entirely to the standalone list.
    return (
      !state.widgetAppCode ||
      !globalSources.has(getSourceAsKey(state.source)) ||
      isActiveWidgetList(state, widgetAppCode, registeredKeys)
    )
  })
}

function isActiveWidgetList(
  state: StoredListState,
  widgetAppCode: string | undefined,
  registrations: Set<string>,
): boolean {
  return (
    state.widgetAppCode === widgetAppCode &&
    !state.isRemoved &&
    (state.isEnabled === true || registrations.has(getListRegistrationKey(state.source, state.widgetAppCode)))
  )
}
