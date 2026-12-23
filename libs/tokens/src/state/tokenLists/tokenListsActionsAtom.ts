import { atom, Getter, Setter } from 'jotai'

import { normalizeError } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import {
  dropRepinnedDuplicates,
  getListRegistrationKey,
  listsEnabledStateAtom,
  listsStatesByChainAtom,
  listsStatesMapAtom,
  RegisteredListSource,
  userAddedListsSourcesAtom,
} from './tokenListsStateAtom'

import { DEFAULT_TOKENS_LISTS, isRwaTokenListSource, LP_TOKEN_LISTS } from '../../const/tokensLists'
import { ListState, TokenListsByChainState } from '../../types'
import { environmentAtom } from '../environmentAtom'

const listWriteQueueAtom = atom<Promise<unknown>>(Promise.resolve())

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

async function persistLists(
  set: Setter,
  previous: TokenListsByChainState,
  next: TokenListsByChainState,
): Promise<void> {
  try {
    await set(listsStatesByChainAtom, next)
  } catch (err: unknown) {
    const error = normalizeError(err)
    // Jotai updates its in-memory value before IndexedDB completes, so roll back a failed write.
    await set(listsStatesByChainAtom, previous).catch(() => undefined)
    throw error
  }
}

function storedListKey(source: string, state: ListState | 'deleted'): string {
  return getListRegistrationKey(source, state === 'deleted' ? undefined : state.widgetAppCode)
}

function upsertLists(
  globalState: TokenListsByChainState,
  chainId: SupportedChainId,
  listsStates: ListState[],
  restoreDeleted: boolean,
): TokenListsByChainState {
  const chainState = globalState[chainId] || {}
  const previousByKey = new Map(
    Object.entries(dropRepinnedDuplicates(chainState, listsStates)).map(([source, state]) => [
      storedListKey(source, state),
      state,
    ]),
  )

  const update = listsStates.reduce<Record<string, ListState | 'deleted'>>((acc, list) => {
    const exact = chainState[list.source]
    // An existing exact source belongs to its original registration, not a different widget.
    if (exact && exact !== 'deleted' && exact.widgetAppCode !== list.widgetAppCode) return acc
    const key = getListRegistrationKey(list.source, list.widgetAppCode)
    const listState = exact === 'deleted' ? 'deleted' : previousByKey.get(key)
    if (listState === 'deleted' && !restoreDeleted) {
      // Legacy RWA removals must recover token metadata for the consent fallback without enabling the list.
      acc[list.source] = isRwaTokenListSource(list.source) ? { ...list, isEnabled: false } : 'deleted'
      return acc
    }
    acc[list.source] = withEnabledState(list, listState)
    return acc
  }, {})

  const restoredKeys = new Set(
    Object.entries(update)
      .filter(([, state]) => state !== 'deleted')
      .map(([source, state]) => storedListKey(source, state)),
  )
  const retainedState = Object.fromEntries(
    Object.entries(chainState).filter(
      ([source, state]) => state !== 'deleted' || !restoredKeys.has(storedListKey(source, state)),
    ),
  )

  return {
    ...globalState,
    [chainId]: dropRepinnedDuplicates({ ...retainedState, ...update }, listsStates),
  }
}

function withEnabledState(list: ListState, previous: ListState | 'deleted' | undefined): ListState {
  const defaultEnabledState = previous === 'deleted' ? true : previous?.isEnabled
  return { ...list, isEnabled: typeof list.isEnabled === 'boolean' ? list.isEnabled : defaultEnabledState }
}

export const upsertListsAtom = atom(
  null,
  (get, set, chainId: SupportedChainId, listsStates: ListState[], restoreDeleted: boolean = false) =>
    enqueueListWrite(get, set, async () => {
      const previous = await get(listsStatesByChainAtom)
      const registrations = get(userAddedListsSourcesAtom)[chainId] || []
      // A refresh may have fetched a widget list before its registration was removed.
      const activeLists = listsStates.filter(
        (list) =>
          !list.widgetAppCode ||
          registrations.some(
            (registration) =>
              !registration.isRemoved &&
              registration.source === list.source &&
              registration.widgetAppCode === list.widgetAppCode,
          ),
      )
      await persistLists(set, previous, upsertLists(previous, chainId, activeLists, restoreDeleted))
    }),
)

function getImportOwner(
  chainId: SupportedChainId,
  source: string,
  widgetAppCode: string | undefined,
  existing: ListState | 'deleted' | undefined,
): string | undefined {
  if (
    [...(DEFAULT_TOKENS_LISTS[chainId] || []), ...LP_TOKEN_LISTS].some(
      (list) => list.source.toLowerCase() === source.toLowerCase(),
    )
  )
    return undefined
  return existing && existing !== 'deleted' ? existing.widgetAppCode : widgetAppCode
}

function isStoredListForOwner(state: ListState | 'deleted' | undefined, owner: string | undefined): state is ListState {
  return !!state && state !== 'deleted' && state.widgetAppCode === owner
}

function skipAutomaticImport(
  matching: RegisteredListSource[],
  exact: ListState | 'deleted' | undefined,
  source: string,
): boolean {
  return (
    matching.some((list) => list.isRemoved) ||
    (!!exact && exact !== 'deleted' && matching.some((list) => list.source === source))
  )
}

export const addListAtom = atom(null, (get, set, state: ListState, restoreDeleted: boolean = true) => {
  const { chainId, widgetAppCode } = get(environmentAtom)
  return enqueueListWrite(get, set, async () => {
    const previous = await get(listsStatesByChainAtom)
    const registrations = get(userAddedListsSourcesAtom)[chainId] || []
    const exact = previous[chainId]?.[state.source]
    const owner = getImportOwner(chainId, state.source, widgetAppCode, exact)
    const key = getListRegistrationKey(state.source, owner)
    const matching = registrations.filter((list) => getListRegistrationKey(list.source, list.widgetAppCode) === key)
    const requestingKey = getListRegistrationKey(state.source, widgetAppCode)
    const requestingRegistrations = registrations.filter(
      (list) => getListRegistrationKey(list.source, list.widgetAppCode) === requestingKey,
    )
    if (!restoreDeleted && skipAutomaticImport([...matching, ...requestingRegistrations], exact, state.source))
      return false

    const list = { ...state, widgetAppCode: owner, isEnabled: restoreDeleted || !exact ? true : undefined }
    const next = upsertLists(previous, chainId, [list], restoreDeleted)
    const added = next[chainId]?.[state.source]
    if (!isStoredListForOwner(added, owner)) return false

    await persistLists(set, previous, next)
    // Register only after the list data was saved; a failure must not report a successful import.
    set(userAddedListsSourcesAtom, (all) => ({
      ...all,
      [chainId]: [
        ...(all[chainId] || []).filter((item) => getListRegistrationKey(item.source, item.widgetAppCode) !== key),
        { source: state.source, widgetAppCode: owner, priority: state.priority },
      ],
    }))
    return true
  })
})

function removeListState(
  networkState: Record<string, ListState | 'deleted'>,
  source: string,
  owner: string | undefined,
  cleanup: boolean,
): Record<string, ListState | 'deleted'> {
  const listState = networkState[source]
  const key = getListRegistrationKey(source, owner)
  // Widget preferences stay in the owning registration rather than a shared URL tombstone.
  const nextState = { ...networkState }
  if (owner) {
    for (const [storedSource, storedState] of Object.entries(networkState)) {
      if (storedState === 'deleted' || storedListKey(storedSource, storedState) !== key) continue
      if (isRwaTokenListSource(storedSource)) {
        nextState[storedSource] = { ...storedState, isEnabled: false }
      } else {
        delete nextState[storedSource]
      }
    }
  } else if (!cleanup) {
    nextState[source] =
      isRwaTokenListSource(source) && listState && listState !== 'deleted'
        ? { ...listState, isEnabled: false }
        : 'deleted'
  }
  return nextState
}

export const removeListAtom = atom(
  null,
  (get, set, source: string, widgetAppCode?: string, cleanup: boolean = false) => {
    const { chainId } = get(environmentAtom)
    return enqueueListWrite(get, set, async () => {
      const previous = await get(listsStatesByChainAtom)
      const networkState = previous[chainId] || {}
      const listState = networkState[source]
      const owner = widgetAppCode || (listState && listState !== 'deleted' ? listState.widgetAppCode : undefined)
      const key = getListRegistrationKey(source, owner)

      const nextState = removeListState(networkState, source, owner, cleanup)
      await persistLists(set, previous, { ...previous, [chainId]: nextState })
      set(userAddedListsSourcesAtom, (all) => ({
        ...all,
        [chainId]: [
          ...(all[chainId] || []).filter((item) => getListRegistrationKey(item.source, item.widgetAppCode) !== key),
          ...(owner && !cleanup ? [{ source, widgetAppCode: owner, isRemoved: true }] : []),
        ],
      }))
    })
  },
)

export const toggleListAtom = atom(null, (get, set, source: string) => {
  const { chainId } = get(environmentAtom)
  return enqueueListWrite(get, set, async () => {
    const previous = await get(listsStatesByChainAtom)
    const listsEnabledState = await get(listsEnabledStateAtom)
    const states = await get(listsStatesMapAtom)
    if (!states[source]) return

    const list = { ...states[source], isEnabled: !listsEnabledState[source] }
    await persistLists(set, previous, upsertLists(previous, chainId, [list], false))
  })
})
