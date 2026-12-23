import { atom, ExtractAtomValue } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { atomWithIdbStorage, getJotaiMergerStorage } from '@cowprotocol/core'
import { mapSupportedNetworks } from '@cowprotocol/cow-sdk'
import { PersistentStateByChain } from '@cowprotocol/types'

import { DEFAULT_TOKENS_LISTS, isRwaTokenListSource, LP_TOKEN_LISTS } from '../../const/tokensLists'
import { ListSourceConfig, ListState, TokenListsByChainState, TokenListsState } from '../../types'
import { getListStorageKey, getSourceAsKey } from '../../utils/getSourceAsKey'
import { environmentAtom } from '../environmentAtom'
import { tokenListsMigrated } from '../migrations/tokenListsMigrations'

export type RegisteredListSource = ListSourceConfig & { isRemoved?: boolean }
type ListEnvironment = ExtractAtomValue<typeof environmentAtom>

export const userAddedListsSourcesAtom = atomWithStorage<PersistentStateByChain<RegisteredListSource[]>>(
  'userAddedTokenListsAtom:v3',
  mapSupportedNetworks([]),
  getJotaiMergerStorage(),
)

export function getListSources(
  { chainId, isYieldEnabled }: ListEnvironment,
  registrations: RegisteredListSource[],
): ListSourceConfig[] {
  const shipped = [...(DEFAULT_TOKENS_LISTS[chainId] || []), ...(isYieldEnabled ? LP_TOKEN_LISTS : [])]
  const shippedKeys = new Set(shipped.map((list) => getListRegistrationKey(list.source)))
  return [
    ...shipped,
    ...registrations.filter(
      (list) => !list.isRemoved && !shippedKeys.has(getListRegistrationKey(list.source, list.widgetAppCode)),
    ),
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
  lists: Record<string, ListState | 'deleted'>,
  shipped: readonly Pick<ListSourceConfig, 'source' | 'widgetAppCode'>[],
): Record<string, ListState | 'deleted'> {
  const shippedSources = new Set(shipped.map((list) => getListStorageKey(list.source, list.widgetAppCode)))
  const byRegistration = new Map<string, { source: string; state: ListState | 'deleted' }>()

  for (const [storedSource, state] of Object.entries(lists)) {
    const source = state === 'deleted' ? storedSource : getListStorageKey(state.source, state.widgetAppCode)
    const key = storedListKey(storedSource, state)
    const kept = byRegistration.get(key)
    if (!kept) {
      byRegistration.set(key, { source, state })
      continue
    }

    const isDeleted = state === 'deleted'
    const prefer =
      isDeleted !== (kept.state === 'deleted')
        ? isDeleted === !isRwaTokenListSource(storedSource)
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
  chainState: Record<string, ListState | 'deleted'>,
  environment: ListEnvironment,
  registrations: RegisteredListSource[],
  virtualLists: TokenListsState,
): TokenListsState {
  const sources = getListSources(environment, registrations)
  const removed = new Set(
    registrations
      .filter((list) => list.isRemoved)
      .map((list) => getListRegistrationKey(list.source, list.widgetAppCode)),
  )
  const result: TokenListsState = {}
  for (const list of Object.values(dropRepinnedDuplicates(chainState, sources))) {
    if (list === 'deleted' || !isVisibleList(list, environment, removed)) continue
    if (!result[list.source] || list.widgetAppCode) result[list.source] = list
  }

  for (const list of Object.values(virtualLists)) {
    if (environment.widgetAppCode || !list.widgetAppCode) result[list.source] = list
  }
  return result
}

export function storedListKey(source: string, state: ListState | 'deleted'): string {
  return state === 'deleted'
    ? getListRegistrationKey(source)
    : getListRegistrationKey(state.source, state.widgetAppCode)
}

function isVisibleList(
  list: ListState,
  { widgetAppCode, selectedLists }: ListEnvironment,
  removed: Set<string>,
): boolean {
  if (list.widgetAppCode && list.widgetAppCode !== widgetAppCode) return false
  if (!widgetAppCode) return true
  if (selectedLists?.length && !selectedLists.includes(list.source.toLowerCase())) return false
  if (!list.widgetAppCode && removed.has(getListRegistrationKey(list.source, widgetAppCode))) return false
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
