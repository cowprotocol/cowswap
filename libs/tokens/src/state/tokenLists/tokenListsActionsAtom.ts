import { atom, Getter, Setter } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { normalizeError } from '@cowprotocol/common-utils'
import { getJotaiMergerStorage } from '@cowprotocol/core'
import { mapSupportedNetworks, SupportedChainId } from '@cowprotocol/cow-sdk'
import { PersistentStateByChain } from '@cowprotocol/types'

import {
  dropRepinnedDuplicates,
  getListEnabled,
  getListRegistrationKey,
  getListSources,
  getVisibleLists,
  listsStatesByChainAtom,
  isRemovedList,
  storedListKey,
  userAddedListsSourcesAtom,
  virtualListsStateAtom,
} from './tokenListsStateAtom'

import { isRwaTokenListSource } from '../../const/tokensLists'
import { ListSourceConfig, ListState, StoredListState, TokenListsByChainState } from '../../types'
import { getListStorageKey } from '../../utils/getSourceAsKey'
import { environmentAtom } from '../environmentAtom'

const TOKEN_LISTS_CONTENT_LIMIT = 10_000

const listWriteQueueAtom = atom<Promise<unknown>>(Promise.resolve())

const listRefreshRequestsAtom = atom<Partial<Record<SupportedChainId, symbol>>>({})

export const lastUpdateTimeAtom = atomWithStorage<PersistentStateByChain<number>>(
  'tokens:lastUpdateTimeAtom:v7',
  mapSupportedNetworks(0),
  getJotaiMergerStorage(),
  { getOnInit: true },
)

export const updateLastUpdateTimeAtom = atom(null, (get, set, chainId: SupportedChainId, time: number) => {
  set(lastUpdateTimeAtom, { ...get(lastUpdateTimeAtom), [chainId]: time })
})

export const beginListRefreshAtom = atom(null, (get, set, chainId: SupportedChainId) => {
  const request = Symbol()
  set(listRefreshRequestsAtom, { ...get(listRefreshRequestsAtom), [chainId]: request })
  return request
})

interface ListRefreshOptions {
  sources?: readonly ListSourceConfig[]
  onlyMissing?: boolean
  request?: symbol
}

interface RegistrationChange {
  previous: PersistentStateByChain<ListSourceConfig[]>
  next: PersistentStateByChain<ListSourceConfig[]>
  beforeState?: boolean
}

function enqueueListWrite<T>(get: Getter, set: Setter, write: () => Promise<T>): Promise<T> {
  // IndexedDB writes replace the whole chain map; read and persist in one serialized operation.
  const next = get(listWriteQueueAtom).then(write, write)
  set(
    listWriteQueueAtom,
    next.then(
      () => undefined,
      () => undefined,
    ),
  )
  return next
}

function hasMatchingOwner(existing: StoredListState | 'deleted' | undefined, list: ListState): boolean {
  return !!existing && existing !== 'deleted' && (existing.widgetAppCode || '') === (list.widgetAppCode || '')
}

function isActiveRefresh(
  list: ListState,
  registrations: ListSourceConfig[],
  chainState: TokenListsByChainState[SupportedChainId],
  refresh?: ListRefreshOptions,
): boolean {
  const existing = chainState?.[getListStorageKey(list.source, list.widgetAppCode)]
  if (list.widgetAppCode && isRemovedList(existing)) return false
  if (refresh?.onlyMissing && hasMatchingOwner(existing, list)) return false
  // A newly re-added registration has a different identity even if its URL and owner are unchanged.
  return (
    !list.widgetAppCode ||
    registrations.some(
      (registration) =>
        registration.source === list.source &&
        registration.widgetAppCode === list.widgetAppCode &&
        (!refresh?.sources || refresh.sources.includes(registration)),
    )
  )
}

async function persistLists(
  set: Setter,
  previous: TokenListsByChainState,
  next: TokenListsByChainState,
  registrations?: RegistrationChange,
): Promise<void> {
  try {
    // On removal the durable deletion marker wins even if the old registration survives a crash.
    // On add the registration is saved first; a failed/interrupted restore leaves the marker intact.
    if (registrations?.beforeState) await set(userAddedListsSourcesAtom, registrations.next)
    await set(listsStatesByChainAtom, next)
    if (registrations && !registrations.beforeState) await set(userAddedListsSourcesAtom, registrations.next)
  } catch (err: unknown) {
    const error = normalizeError(err)
    // Both storage atoms update their in-memory values before the storage write completes.
    const rollback = await Promise.allSettled([
      Promise.resolve().then(() => set(listsStatesByChainAtom, previous)),
      Promise.resolve().then(() => registrations && set(userAddedListsSourcesAtom, registrations.previous)),
    ])
    const failed = rollback.find((result) => result.status === 'rejected')
    if (failed) throw new AggregateError([error, normalizeError(failed.reason)], error.message)
    throw error
  }
}

function upsertLists(
  globalState: TokenListsByChainState,
  chainId: SupportedChainId,
  listsStates: ListState[],
  restoreDeleted: boolean,
): TokenListsByChainState {
  const chainState = dropRepinnedDuplicates(globalState[chainId] || {}, listsStates)
  const byKey = new Map(
    Object.entries(chainState).map(([source, state]) => [storedListKey(source, state), { source, state }]),
  )
  for (const list of listsStates) {
    const key = getListRegistrationKey(list.source, list.widgetAppCode)
    const previous = byKey.get(key)
    const storageKey = getListStorageKey(list.source, list.widgetAppCode)
    const previousState = previous?.state
    if (previous) delete chainState[previous.source]
    // Legacy RWA removals must recover metadata without enabling the list.
    const state =
      !restoreDeleted && previousState && isRemovedList(previousState)
        ? !list.widgetAppCode && isRwaTokenListSource(list.source)
          ? { ...list, isEnabled: false }
          : previousState
        : withEnabledState(list, previousState)
    chainState[storageKey] = state
    byKey.set(key, { source: storageKey, state })
  }

  return { ...globalState, [chainId]: chainState }
}

function withEnabledState(list: ListState, previous: StoredListState | 'deleted' | undefined): ListState {
  const defaultEnabledState = previous === 'deleted' ? true : previous?.isEnabled
  return { ...list, isEnabled: typeof list.isEnabled === 'boolean' ? list.isEnabled : defaultEnabledState }
}

export const upsertListsAtom = atom(
  null,
  (
    get,
    set,
    chainId: SupportedChainId,
    listsStates: ListState[],
    restoreDeleted: boolean = false,
    refresh?: ListRefreshOptions,
  ) =>
    enqueueListWrite(get, set, async () => {
      const previous = await get(listsStatesByChainAtom)
      // Check inside the queue, not just when the network response arrives.
      if (refresh?.request && get(listRefreshRequestsAtom)[chainId] !== refresh.request) return
      const registrations = get(userAddedListsSourcesAtom)[chainId] || []
      const activeLists = listsStates.filter((list) => isActiveRefresh(list, registrations, previous[chainId], refresh))
      if (!refresh || activeLists.length) {
        await persistLists(set, previous, upsertLists(previous, chainId, activeLists, restoreDeleted))
      }
      if (refresh?.request && get(listRefreshRequestsAtom)[chainId] === refresh.request) {
        set(updateLastUpdateTimeAtom, chainId, Date.now())
      }
    }),
)

function registrationChange(
  get: Getter,
  chainId: SupportedChainId,
  key: string,
  replacement?: ListSourceConfig,
): RegistrationChange {
  const previous = get(userAddedListsSourcesAtom)
  const remaining = (previous[chainId] || []).filter(
    (item) => getListRegistrationKey(item.source, item.widgetAppCode) !== key,
  )
  return {
    previous,
    beforeState: !!replacement,
    next: { ...previous, [chainId]: replacement ? [...remaining, replacement] : remaining },
  }
}

function skipAutomaticImport(matching: ListSourceConfig[], exact?: StoredListState | 'deleted'): boolean {
  return isRemovedList(exact) || (!!exact && matching.length > 0)
}

function validateListVolume(chainState: TokenListsByChainState[SupportedChainId]): void {
  const totalCount = Object.values(chainState || {}).reduce(
    (count, state) => count + (state === 'deleted' ? 0 : state.list.tokens.length),
    0,
  )
  if (totalCount > TOKEN_LISTS_CONTENT_LIMIT) {
    throw new Error(
      `Cannot add token list.\nToken lists content limit exceeded: ${TOKEN_LISTS_CONTENT_LIMIT}.\nProjected tokens count: ${totalCount}.`,
    )
  }
}

export const addListAtom = atom(null, (get, set, state: ListState, restoreDeleted: boolean = true) => {
  const { chainId, widgetAppCode: environmentOwner } = get(environmentAtom)
  const widgetAppCode = environmentOwner || undefined
  if (!restoreDeleted && !widgetAppCode?.trim()) return Promise.resolve(false)
  return enqueueListWrite(get, set, async () => {
    const previous = await get(listsStatesByChainAtom)
    const registrations = get(userAddedListsSourcesAtom)[chainId] || []
    const key = getListRegistrationKey(state.source, widgetAppCode)
    const matching = registrations.filter((list) => getListRegistrationKey(list.source, list.widgetAppCode) === key)
    const storageKey = getListStorageKey(state.source, widgetAppCode)
    const exact = dropRepinnedDuplicates(previous[chainId] || {}, [])[storageKey]
    if (!restoreDeleted && skipAutomaticImport(matching, exact)) return false

    const list = { ...state, widgetAppCode, isEnabled: true }
    const next = upsertLists(previous, chainId, [list], restoreDeleted)
    const added = next[chainId]?.[storageKey]
    if (!added || added === 'deleted') return false
    validateListVolume(next[chainId])

    await persistLists(
      set,
      previous,
      next,
      registrationChange(get, chainId, key, {
        source: state.source,
        widgetAppCode,
        priority: state.priority,
      }),
    )
    return true
  })
})

function removeListState(
  networkState: Record<string, StoredListState | 'deleted'>,
  source: string,
  owner: string | undefined,
  cleanup: boolean,
): Record<string, StoredListState | 'deleted'> {
  if (owner) return removeWidgetListState(networkState, source, owner, cleanup)
  const nextState = { ...networkState }
  if (cleanup) return nextState
  const key = getListRegistrationKey(source)

  for (const [storedSource, storedState] of Object.entries(networkState)) {
    if (storedListKey(storedSource, storedState) !== key) continue
    if (storedState !== 'deleted' && isRwaTokenListSource(storedState.source)) {
      nextState[storedSource] = { ...storedState, isEnabled: false }
    } else {
      delete nextState[storedSource]
    }
  }
  if (
    !Object.values(nextState).some(
      (state) => state !== 'deleted' && getListRegistrationKey(state.source, state.widgetAppCode) === key,
    )
  ) {
    nextState[source] = 'deleted'
  }

  return nextState
}

function removeWidgetListState(
  networkState: Record<string, StoredListState | 'deleted'>,
  source: string,
  owner: string,
  cleanup: boolean,
): Record<string, StoredListState | 'deleted'> {
  const nextState = { ...networkState }
  const storageKey = getListStorageKey(source, owner)
  const entry = networkState[storageKey]
  if (cleanup && isRemovedList(entry)) return nextState
  if (entry && entry !== 'deleted' && isRwaTokenListSource(entry.source)) {
    nextState[storageKey] = { ...entry, isEnabled: false, ...(cleanup ? {} : { isRemoved: true }) }
  } else if (cleanup) {
    delete nextState[storageKey]
  } else {
    nextState[storageKey] = 'deleted'
  }
  return nextState
}

export const removeListAtom = atom(
  null,
  (get, set, source: string, widgetAppCode?: string, cleanup: boolean = false) => {
    const environment = get(environmentAtom)
    const { chainId } = environment
    return enqueueListWrite(get, set, async () => {
      const previous = await get(listsStatesByChainAtom)
      const networkState = dropRepinnedDuplicates(previous[chainId] || {}, [])
      const registrations = get(userAddedListsSourcesAtom)[chainId] || []
      const visible = getVisibleLists(networkState, environment, registrations, {})
      const owner = widgetAppCode || visible[source]?.widgetAppCode || environment.widgetAppCode || undefined
      const key = getListRegistrationKey(source, owner)
      const nextState = removeListState(networkState, source, owner, cleanup)

      await persistLists(set, previous, { ...previous, [chainId]: nextState }, registrationChange(get, chainId, key))
    })
  },
)

export const toggleListAtom = atom(null, (get, set, source: string) => {
  const environment = get(environmentAtom)
  const { chainId } = environment
  const virtualLists = get(virtualListsStateAtom)
  return enqueueListWrite(get, set, async () => {
    const previous = await get(listsStatesByChainAtom)
    const registrations = get(userAddedListsSourcesAtom)[chainId] || []
    const states = getVisibleLists(previous[chainId] || {}, environment, registrations, virtualLists)
    const list = states[source]
    if (!list || virtualLists[source]) return

    const isEnabled = getListEnabled(list, getListSources(environment, registrations))
    await persistLists(set, previous, upsertLists(previous, chainId, [{ ...list, isEnabled: !isEnabled }], false))
  })
})
