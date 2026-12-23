import { atom } from 'jotai'

import { getTokenId, SupportedChainId, TokenId } from '@cowprotocol/cow-sdk'

import { dropRepinnedDuplicates, listsStatesByChainAtom } from './tokenListsStateAtom'

import { DEFAULT_TOKENS_LISTS, isRwaTokenListSource } from '../../const/tokensLists'
import { ListState } from '../../types'
import { getSourceAsKey } from '../../utils/getSourceAsKey'

export type RwaToken = ListState['list']['tokens'][number]

/**
 * Tokens of the RWA lists on every chain, by token id.
 * Not limited to the current chain: a cross-chain swap buys a token on the destination chain.
 * Built from stored lists rather than `listsStatesMapAtom`, which drops the lists a widget integrator
 * has not selected: RWA rules must still apply to those tokens.
 */
export const rwaTokensAtom = atom(async (get): Promise<Map<TokenId, RwaToken>> => {
  const listsStatesByChain = await get(listsStatesByChainAtom)
  const tokens = new Map<TokenId, RwaToken>()

  for (const [chainId, chainListsStates] of Object.entries(listsStatesByChain)) {
    if (!chainListsStates) continue

    const states = Object.values(
      dropRepinnedDuplicates(chainListsStates, DEFAULT_TOKENS_LISTS[Number(chainId) as SupportedChainId] || []),
    )
    const globalSources = new Set(
      states.flatMap((state) => (state !== 'deleted' && !state.widgetAppCode ? [getSourceAsKey(state.source)] : [])),
    )
    for (const state of states) {
      if (state === 'deleted' || !isRwaTokenListSource(state.source)) continue
      // A current standalone list is authoritative, including when it contains no tokens.
      // Widget metadata is only a fallback until that list has been fetched.
      if (state.widgetAppCode && globalSources.has(getSourceAsKey(state.source))) continue

      for (const token of state.list.tokens) {
        tokens.set(getTokenId({ chainId: token.chainId, address: token.address }), token)
      }
    }
  }

  return tokens
})
