import { atom, ExtractAtomValue } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { atomWithIdbStorage, getJotaiMergerStorage } from '@cowprotocol/core'
import { mapSupportedNetworks } from '@cowprotocol/cow-sdk'
import { PersistentStateByChain } from '@cowprotocol/types'

import { DEFAULT_TOKENS_LISTS, isRwaTokenListSource, LP_TOKEN_LISTS } from '../../const/tokensLists'
import { ListSourceConfig, ListState, StoredListState, TokenListsByChainState, TokenListsState } from '../../types'
import { getListStorageKey, getSourceAsKey } from '../../utils/getSourceAsKey'
import { environmentAtom } from '../environmentAtom'
import { tokenListsMigrated } from '../migrations/tokenListsMigrations'

type ListEnvironment = ExtractAtomValue<typeof environmentAtom>

export const userAddedListsSourcesAtom = atomWithStorage<PersistentStateByChain<ListSourceConfig[]>>(
  'userAddedTokenListsAtom:v3',
  mapSupportedNetworks([]),
  getJotaiMergerStorage(),
)

export function getListSources(
  { chainId, isYieldEnabled }: ListEnvironment,
  registrations: ListSourceConfig[],
): ListSourceConfig[] {
  const shipped = [...(DEFAULT_TOKENS_LISTS[chainId] || []), ...(isYieldEnabled ? LP_TOKEN_LISTS : [])]
  const shippedKeys = new Set(shipped.map((list) => getListRegistrationKey(list.source)))
  return [
    ...shipped,
    ...registrations.filter((list) => !shippedKeys.has(getListRegistrationKey(list.source, list.widgetAppCode))),
  ]
}

export const allListsSourcesAtom = atom((get) => {
  const environment = get(environmentAtom)
  return getListSources(environment, get(userAddedListsSourcesAtom)[environment.chainId] || [])
})

// Migrating from localStorage to indexedDB
localStorage.removeItem('allTokenListsInfoAtom:v5')

/**
 * Lists states (user preferences)
 * Note: v6 -> v7 migration is handled by migrateTokenListsFromGithubCdn()
 * Note: v7 -> v8 -> v9 -> v10 migrations are handled by migrateRetiredTokenLists()
 *
 * @warning any migration or changes to this atom should be accompanied by a reset in tokens:lastUpdateTimeAtom:v7
 */
export const listsStatesByChainAtom = atomWithIdbStorage<TokenListsByChainState>(
  'allTokenListsInfoAtom:v10',
  mapSupportedNetworks({}),
  tokenListsMigrated,
)

export const tokenListsUpdatingAtom = atom<boolean>(false)

/**
 * Virtual lists are created programmatically, are not persisted, and are always enabled.
 */
export const virtualListsStateAtom = atom<TokenListsState>({})

/**
 * Default lists can be re-pinned, while widget registrations are scoped to an exact URL and owner.
 * Preserve deletion markers across re-pins, except RWA metadata needed for consent checks.
 */
export function dropRepinnedDuplicates(
  lists: Record<string, StoredListState | 'deleted'>,
  shipped: readonly Pick<ListSourceConfig, 'source' | 'widgetAppCode'>[],
): Record<string, StoredListState | 'deleted'> {
  const shippedSources = new Set(shipped.map((list) => getListStorageKey(list.source, list.widgetAppCode)))
  const byRegistration = new Map<string, { source: string; state: StoredListState | 'deleted' }>()

  for (const [storedSource, state] of Object.entries(lists)) {
    const source = state === 'deleted' ? storedSource : getListStorageKey(state.source, state.widgetAppCode)
    const key = storedListKey(storedSource, state)
    const kept = byRegistration.get(key)
    if (!kept) {
      byRegistration.set(key, { source, state })
      continue
    }

    const isDeleted = isRemovedList(state)
    const prefer =
      isDeleted !== isRemovedList(kept.state)
        ? isDeleted === !isRwaTokenListSource(source)
        : !shippedSources.has(kept.source) && shippedSources.has(source)
    if (prefer) byRegistration.set(key, { source, state })
  }

  return Object.fromEntries([...byRegistration.values()].map(({ source, state }) => [source, state]))
}

export function getListEnabled(list: ListState, sources: ListSourceConfig[]): boolean {
  return (
    list.isEnabled ??
    !!sources.find(
      (config) =>
        getListRegistrationKey(config.source, config.widgetAppCode) ===
        getListRegistrationKey(list.source, list.widgetAppCode),
    )?.enabledByDefault
  )
}

export function getListRegistrationKey(source: string, widgetAppCode?: string): string {
  return JSON.stringify([widgetAppCode || '', widgetAppCode ? source.toLowerCase().trim() : getSourceAsKey(source)])
}

export function getVisibleLists(
  chainState: Record<string, StoredListState | 'deleted'>,
  environment: ListEnvironment,
  registrations: ListSourceConfig[],
  virtualLists: TokenListsState,
): TokenListsState {
  const sources = getListSources(environment, registrations)
  const normalized = dropRepinnedDuplicates(chainState, sources)
  const result: TokenListsState = {}
  for (const list of Object.values(normalized)) {
    if (list === 'deleted' || list.isRemoved || !isVisibleList(list, environment, normalized)) continue
    if (!result[list.source] || list.widgetAppCode) result[list.source] = list
  }

  for (const list of Object.values(virtualLists)) {
    if (environment.widgetAppCode || !list.widgetAppCode) result[list.source] = list
  }
  return result
}

export function isRemovedList(state: StoredListState | 'deleted' | undefined): boolean {
  return state === 'deleted' || !!state?.isRemoved
}

// Scoped deletion markers already use the serialized [owner, URL] registration key.
export function storedListKey(source: string, state: StoredListState | 'deleted'): string {
  return state === 'deleted'
    ? source.startsWith('[')
      ? source
      : getListRegistrationKey(source)
    : getListRegistrationKey(state.source, state.widgetAppCode)
}

function isVisibleList(
  list: ListState,
  { widgetAppCode, selectedLists }: ListEnvironment,
  chainState: Record<string, StoredListState | 'deleted'>,
): boolean {
  if (list.widgetAppCode && list.widgetAppCode !== widgetAppCode) return false
  if (!widgetAppCode) return true
  if (selectedLists?.length && !selectedLists.includes(list.source.toLowerCase())) return false
  if (!list.widgetAppCode && isRemovedList(chainState[getListStorageKey(list.source, widgetAppCode)])) return false
  return true
}

export const listsStatesMapAtom = atom(async (get) => {
  const environment = get(environmentAtom)
  const virtualLists = get(virtualListsStateAtom)
  const registrations = get(userAddedListsSourcesAtom)[environment.chainId] || []
  const allTokenListsInfo = await get(listsStatesByChainAtom)
  return getVisibleLists(allTokenListsInfo[environment.chainId] || {}, environment, registrations, virtualLists)
})

export const listsStatesListAtom = atom(async (get) => {
  return Object.values(await get(listsStatesMapAtom))
})

export const listsEnabledStateAtom = atom(async (get) => {
  const { widgetAppCode } = get(environmentAtom)
  const sources = get(allListsSourcesAtom)
  const virtualListsState = get(virtualListsStateAtom)
  const listStates = await get(listsStatesMapAtom)

  const state: Record<string, boolean> = {}
  for (const config of sources) {
    if (!config.widgetAppCode || config.widgetAppCode === widgetAppCode) {
      state[config.source] = !!config.enabledByDefault
    }
  }
  for (const list of Object.values(listStates)) {
    state[list.source] = getListEnabled(list, sources)
  }
  for (const source of Object.keys(virtualListsState)) state[source] = true

  return state
})
