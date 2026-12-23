import { atom, Getter, Setter } from 'jotai'

import { normalizeError } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { PersistentStateByChain } from '@cowprotocol/types'

import {
  dropRepinnedDuplicates,
  getListEnabled,
  getListRegistrationKey,
  getListSources,
  getVisibleLists,
  listsStatesByChainAtom,
  RegisteredListSource,
  storedListKey,
  userAddedListsSourcesAtom,
  virtualListsStateAtom,
} from './tokenListsStateAtom'

import { isRwaTokenListSource } from '../../const/tokensLists'
import { ListSourceConfig, ListState, TokenListsByChainState } from '../../types'
import { getListStorageKey } from '../../utils/getSourceAsKey'
import { environmentAtom } from '../environmentAtom'

const listWriteQueueAtom = atom<Promise<unknown>>(Promise.resolve())

interface ListRefreshOptions {
  sources?: readonly ListSourceConfig[]
  onlyMissing?: boolean
}

interface RegistrationChange {
  previous: PersistentStateByChain<RegisteredListSource[]>
  next: PersistentStateByChain<RegisteredListSource[]>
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

function isActiveRefresh(
  list: ListState,
  registrations: RegisteredListSource[],
  chainState: TokenListsByChainState[SupportedChainId],
  refresh?: ListRefreshOptions,
): boolean {
  const existing = chainState?.[getListStorageKey(list.source, list.widgetAppCode)]
  if (
    refresh?.onlyMissing &&
    existing &&
    existing !== 'deleted' &&
    (existing.widgetAppCode || '') === (list.widgetAppCode || '')
  ) {
    return false
  }
  // A newly re-added registration has a different identity even if its URL and owner are unchanged.
  return (
    !list.widgetAppCode ||
    registrations.some(
      (registration) =>
        !registration.isRemoved &&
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
    await set(listsStatesByChainAtom, next)
    if (registrations) await set(userAddedListsSourcesAtom, registrations.next)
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
      previousState === 'deleted' && !restoreDeleted
        ? isRwaTokenListSource(list.source)
          ? { ...list, isEnabled: false }
          : 'deleted'
        : withEnabledState(list, previousState)
    chainState[storageKey] = state
    byKey.set(key, { source: storageKey, state })
  }

  return { ...globalState, [chainId]: chainState }
}

function withEnabledState(list: ListState, previous: ListState | 'deleted' | undefined): ListState {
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
      const registrations = get(userAddedListsSourcesAtom)[chainId] || []
      const activeLists = listsStates.filter((list) => isActiveRefresh(list, registrations, previous[chainId], refresh))
      if (refresh && !activeLists.length) return
      await persistLists(set, previous, upsertLists(previous, chainId, activeLists, restoreDeleted))
    }),
)

function registrationChange(
  get: Getter,
  chainId: SupportedChainId,
  key: string,
  replacement?: RegisteredListSource,
): RegistrationChange {
  const previous = get(userAddedListsSourcesAtom)
  const remaining = (previous[chainId] || []).filter(
    (item) => getListRegistrationKey(item.source, item.widgetAppCode) !== key,
  )
  return {
    previous,
    next: { ...previous, [chainId]: replacement ? [...remaining, replacement] : remaining },
  }
}

function skipAutomaticImport(matching: RegisteredListSource[], exact?: ListState | 'deleted'): boolean {
  return matching.some((list) => list.isRemoved) || (!!exact && exact !== 'deleted' && matching.length > 0)
}

export const addListAtom = atom(null, (get, set, state: ListState, restoreDeleted: boolean = true) => {
  const { chainId, widgetAppCode } = get(environmentAtom)
  if (!restoreDeleted && !widgetAppCode?.trim()) return Promise.resolve(false)
  return enqueueListWrite(get, set, async () => {
    const previous = await get(listsStatesByChainAtom)
    const registrations = get(userAddedListsSourcesAtom)[chainId] || []
    const key = getListRegistrationKey(state.source, widgetAppCode)
    const matching = registrations.filter((list) => getListRegistrationKey(list.source, list.widgetAppCode) === key)
    const storageKey = getListStorageKey(state.source, widgetAppCode)
    const exact = dropRepinnedDuplicates(previous[chainId] || {}, [])[storageKey]
    if (!restoreDeleted && skipAutomaticImport(matching, exact)) return false

    const list = { ...state, widgetAppCode, isEnabled: restoreDeleted || !exact ? true : undefined }
    const next = upsertLists(previous, chainId, [list], restoreDeleted)
    const added = next[chainId]?.[storageKey]
    if (!added || added === 'deleted') return false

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
  networkState: Record<string, ListState | 'deleted'>,
  source: string,
  owner: string | undefined,
  cleanup: boolean,
): Record<string, ListState | 'deleted'> {
  const key = getListRegistrationKey(source, owner)
  const nextState = { ...networkState }
  if (!owner && cleanup) return nextState

  for (const [storedSource, storedState] of Object.entries(networkState)) {
    if (storedListKey(storedSource, storedState) !== key) continue
    if (storedState !== 'deleted' && isRwaTokenListSource(storedState.source)) {
      nextState[storedSource] = { ...storedState, isEnabled: false }
    } else {
      delete nextState[storedSource]
    }
  }
  if (
    !owner &&
    !Object.values(nextState).some(
      (state) => state !== 'deleted' && getListRegistrationKey(state.source, state.widgetAppCode) === key,
    )
  ) {
    nextState[source] = 'deleted'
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
      const owner = widgetAppCode ?? visible[source]?.widgetAppCode
      const key = getListRegistrationKey(source, owner)
      const nextState = removeListState(networkState, source, owner, cleanup)
      const replacement = owner && !cleanup ? { source, widgetAppCode: owner, isRemoved: true } : undefined

      await persistLists(
        set,
        previous,
        { ...previous, [chainId]: nextState },
        registrationChange(get, chainId, key, replacement),
      )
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
