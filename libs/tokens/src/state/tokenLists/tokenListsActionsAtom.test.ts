import { createStore } from 'jotai'

import { localForageJotai } from '@cowprotocol/core'
import { getTokenId, mapSupportedNetworks, SupportedChainId } from '@cowprotocol/cow-sdk'

import { rwaTokensAtom } from './rwaTokensAtom'
import {
  addListAtom,
  beginListRefreshAtom,
  lastUpdateTimeAtom,
  removeListAtom,
  toggleListAtom,
  upsertListsAtom,
} from './tokenListsActionsAtom'
import {
  allListsSourcesAtom,
  listsStatesByChainAtom,
  listsStatesMapAtom,
  userAddedListsSourcesAtom,
} from './tokenListsStateAtom'

import { DEFAULT_TOKENS_LISTS, LP_TOKEN_LISTS } from '../../const/tokensLists'
import { ListState } from '../../types'
import { getMissingRwaLists } from '../../updaters/RwaTokensListsUpdater/getMissingRwaLists'
import { getListStorageKey } from '../../utils/getSourceAsKey'
import { environmentAtom } from '../environmentAtom'

const CHAIN_ID = SupportedChainId.MAINNET
const RWA_LIST_SOURCE = (DEFAULT_TOKENS_LISTS[CHAIN_ID] || []).filter((list) => list.category === 'RWA')[0].source
const DEFAULT_LIST_SOURCE = (DEFAULT_TOKENS_LISTS[CHAIN_ID] || []).filter((list) => list.category !== 'RWA')[0].source
const OTHER_LIST_SOURCE = 'https://example.com/tokenlist.json'

function listState(source: string): ListState {
  return {
    source,
    isEnabled: true,
    list: {
      name: source,
      timestamp: '2024-01-01T00:00:00Z',
      version: { major: 1, minor: 0, patch: 0 },
      tokens: [
        {
          chainId: CHAIN_ID,
          address: '0x1234567890123456789012345678901234567890',
          name: 'T',
          symbol: 'T',
          decimals: 18,
        },
      ],
    },
  }
}

async function removeList(source: string): Promise<ListState | 'deleted' | undefined> {
  const store = createStore()

  store.set(environmentAtom, { chainId: CHAIN_ID })
  store.set(listsStatesByChainAtom, {
    ...mapSupportedNetworks({}),
    [CHAIN_ID]: { [RWA_LIST_SOURCE]: listState(RWA_LIST_SOURCE), [OTHER_LIST_SOURCE]: listState(OTHER_LIST_SOURCE) },
  })

  await store.set(removeListAtom, source)

  return (await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[source]
}

describe('removeListAtom', () => {
  it('deletes a regular list', async () => {
    expect(await removeList(OTHER_LIST_SOURCE)).toBe('deleted')
  })

  it('only disables an RWA list, keeping its tokens', async () => {
    const state = await removeList(RWA_LIST_SOURCE)

    expect(state).toEqual({ ...listState(RWA_LIST_SOURCE), isEnabled: false })
  })
})

describe('removed token list refresh', () => {
  it('keeps a removed list hidden during an automatic refresh and restores it on explicit add', async () => {
    const store = createStore()
    const list = listState(DEFAULT_LIST_SOURCE)
    const otherList = listState(OTHER_LIST_SOURCE)
    store.set(environmentAtom, { chainId: CHAIN_ID })
    store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [CHAIN_ID]: { [DEFAULT_LIST_SOURCE]: list, [OTHER_LIST_SOURCE]: otherList },
    })

    await store.set(removeListAtom, DEFAULT_LIST_SOURCE)
    await store.set(upsertListsAtom, CHAIN_ID, [list, otherList])

    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[DEFAULT_LIST_SOURCE]).toBe('deleted')
    expect((await store.get(listsStatesMapAtom))[DEFAULT_LIST_SOURCE]).toBeUndefined()
    expect((await store.get(listsStatesMapAtom))[OTHER_LIST_SOURCE]).toEqual(otherList)

    await store.set(addListAtom, list)

    expect((await store.get(listsStatesMapAtom))[DEFAULT_LIST_SOURCE]).toMatchObject({ isEnabled: true })
  })

  it('recovers legacy deleted RWA metadata without enabling the list', async () => {
    const store = createStore()
    const list = listState(RWA_LIST_SOURCE)
    const token = list.list.tokens[0]
    store.set(environmentAtom, { chainId: SupportedChainId.BASE })
    store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [CHAIN_ID]: { [RWA_LIST_SOURCE]: 'deleted', [OTHER_LIST_SOURCE]: 'deleted' },
    })

    expect(getMissingRwaLists(await store.get(listsStatesByChainAtom))).toContainEqual(
      expect.objectContaining({ chainId: CHAIN_ID, list: expect.objectContaining({ source: RWA_LIST_SOURCE }) }),
    )

    await store.set(upsertListsAtom, CHAIN_ID, [list, listState(OTHER_LIST_SOURCE)])

    const state = await store.get(listsStatesByChainAtom)
    expect(state[CHAIN_ID]?.[RWA_LIST_SOURCE]).toEqual({ ...list, isEnabled: false })
    expect(state[CHAIN_ID]?.[OTHER_LIST_SOURCE]).toBe('deleted')
    expect(getMissingRwaLists(state).some(({ list }) => list.source === RWA_LIST_SOURCE)).toBe(false)
    expect((await store.get(rwaTokensAtom)).get(getTokenId(token))).toEqual(token)

    await store.set(upsertListsAtom, CHAIN_ID, [{ ...list, isEnabled: undefined }])
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[RWA_LIST_SOURCE]).toMatchObject({ isEnabled: false })
  })

  it('keeps already-stored RWA metadata when an equivalent legacy deletion marker exists', async () => {
    const store = createStore()
    const list = { ...listState(RWA_LIST_SOURCE), isEnabled: false }
    const token = list.list.tokens[0]
    const legacy = RWA_LIST_SOURCE.toUpperCase()
    store.set(environmentAtom, { chainId: CHAIN_ID })
    store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [CHAIN_ID]: { [legacy]: 'deleted', [RWA_LIST_SOURCE]: list },
    })

    await store.set(upsertListsAtom, CHAIN_ID, [listState(OTHER_LIST_SOURCE)])

    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[legacy]).toBeUndefined()
    expect((await store.get(listsStatesMapAtom))[RWA_LIST_SOURCE]).toEqual(list)
    expect((await store.get(rwaTokensAtom)).get(getTokenId(token))).toEqual(token)
  })

  it('preserves a removed list through successive re-pins until an explicit add', async () => {
    const store = createStore()
    const root = 'https://raw.githubusercontent.com/acme/tokenlist'
    const original = listState(`${root}/${'a'.repeat(40)}/list.json`)
    const repinned = listState(`${root}/${'b'.repeat(40)}/list.json`)
    const latest = listState(`${root}/${'c'.repeat(40)}/list.json`)
    const otherList = listState(`${root}/${'c'.repeat(40)}/other.json`)
    store.set(environmentAtom, { chainId: CHAIN_ID })
    store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [CHAIN_ID]: { [original.source]: original, [otherList.source]: otherList },
    })

    await store.set(removeListAtom, original.source)
    await store.set(upsertListsAtom, CHAIN_ID, [repinned, otherList])
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]).toEqual({
      [repinned.source]: 'deleted',
      [otherList.source]: otherList,
    })

    await store.set(upsertListsAtom, CHAIN_ID, [latest, otherList])
    expect(await store.get(listsStatesMapAtom)).toEqual({ [otherList.source]: otherList })
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[latest.source]).toBe('deleted')

    await store.set(addListAtom, repinned)
    await store.set(upsertListsAtom, CHAIN_ID, [latest, otherList])

    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]).toEqual({
      [latest.source]: latest,
      [otherList.source]: otherList,
    })
    expect((await store.get(listsStatesMapAtom))[latest.source]).toMatchObject({ isEnabled: true })
  })

  it('keeps a deletion marker over a stale live alias even during an unrelated refresh', async () => {
    const store = createStore()
    const root = 'https://raw.githubusercontent.com/acme/tokenlist'
    const old = listState(`${root}/main/list.json`)
    const removed = listState(`${root}/${'a'.repeat(40)}/list.json`)
    const other = listState(OTHER_LIST_SOURCE)
    store.set(environmentAtom, { chainId: CHAIN_ID })
    store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [CHAIN_ID]: { [old.source]: old, [removed.source]: 'deleted' },
    })

    expect(await store.get(listsStatesMapAtom)).toEqual({})
    await store.set(upsertListsAtom, CHAIN_ID, [other])
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]).toEqual({
      [removed.source]: 'deleted',
      [other.source]: other,
    })
  })
})

describe('widget list removal ownership', () => {
  const root = 'https://raw.githubusercontent.com/acme/tokenlist'
  const defaultList = listState(`${root}/main/list.json`)
  const widgetList = { ...listState(`${root}/${'b'.repeat(40)}/list.json`), widgetAppCode: 'widget-a' }

  it.each([false, true])('keeps independent list data after widget removal (cleanup=%s)', async (cleanup) => {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    store.set(userAddedListsSourcesAtom, {
      ...mapSupportedNetworks([]),
      [CHAIN_ID]: [{ source: widgetList.source, widgetAppCode: 'widget-a' }],
    })
    await store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [CHAIN_ID]: { [defaultList.source]: defaultList, [widgetList.source]: widgetList },
    })

    expect(await store.get(listsStatesMapAtom)).toMatchObject({
      [defaultList.source]: defaultList,
      [widgetList.source]: widgetList,
    })
    await store.set(removeListAtom, widgetList.source, 'widget-a', cleanup)
    store.set(environmentAtom, { chainId: CHAIN_ID })

    // An automatic refresh of the default and a late response for the removed widget.
    await store.set(upsertListsAtom, CHAIN_ID, [defaultList, widgetList])
    expect(await store.get(listsStatesMapAtom)).toEqual({ [defaultList.source]: defaultList })
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]).toEqual({
      [defaultList.source]: defaultList,
      ...(cleanup ? {} : { [getListStorageKey(widgetList.source, 'widget-a')]: 'deleted' }),
    })
  })

  it('removes a shared fallback only for the named widget and restores it explicitly', async () => {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [CHAIN_ID]: { [defaultList.source]: defaultList },
    })
    expect((await store.get(listsStatesMapAtom))[defaultList.source]).toEqual(defaultList)
    await store.set(removeListAtom, defaultList.source)
    expect((await store.get(listsStatesMapAtom))[defaultList.source]).toBeUndefined()
    expect(await store.set(addListAtom, defaultList, false)).toBe(false)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-b' })
    expect((await store.get(listsStatesMapAtom))[defaultList.source]).toEqual(defaultList)
    store.set(environmentAtom, { chainId: CHAIN_ID })
    expect((await store.get(listsStatesMapAtom))[defaultList.source]).toEqual(defaultList)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    expect(await store.set(addListAtom, defaultList)).toBe(true)
    expect((await store.get(listsStatesMapAtom))[defaultList.source]).toMatchObject({ widgetAppCode: 'widget-a' })
  })

  it.each([undefined, ''])(
    'scopes a legacy empty-owner fallback removal to the current widget (argument=%s)',
    async (owner) => {
      const store = createStore()
      const shared = { ...listState(OTHER_LIST_SOURCE), widgetAppCode: '' }
      const registration = { source: shared.source, widgetAppCode: '' }
      store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
      store.set(userAddedListsSourcesAtom, { ...mapSupportedNetworks([]), [CHAIN_ID]: [registration] })
      await store.set(listsStatesByChainAtom, {
        ...mapSupportedNetworks({}),
        [CHAIN_ID]: { [shared.source]: shared },
      })
      expect((await store.get(listsStatesMapAtom))[shared.source]).toEqual(shared)

      await store.set(removeListAtom, shared.source, owner)

      expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]).toEqual({
        [shared.source]: shared,
        [getListStorageKey(shared.source, 'widget-a')]: 'deleted',
      })
      expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([registration])
      expect((await store.get(listsStatesMapAtom))[shared.source]).toBeUndefined()
      expect(await store.set(addListAtom, shared, false)).toBe(false)
      store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-b' })
      expect((await store.get(listsStatesMapAtom))[shared.source]).toEqual(shared)
      store.set(environmentAtom, { chainId: CHAIN_ID })
      expect((await store.get(listsStatesMapAtom))[shared.source]).toEqual(shared)

      await store.set(removeListAtom, shared.source, '')
      expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[shared.source]).toBe('deleted')
      expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([])
    },
  )

  it('normalizes a new empty-owner import while preserving named explicit removal owners', async () => {
    const store = createStore()
    const shared = listState(OTHER_LIST_SOURCE)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: '' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))

    expect(await store.set(addListAtom, shared)).toBe(true)
    const stored = (await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[shared.source]
    expect(stored).toMatchObject({ widgetAppCode: undefined, isEnabled: true })
    expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([
      expect.objectContaining({ source: shared.source, widgetAppCode: undefined }),
    ])

    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-b' })
    await store.set(addListAtom, shared)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    await store.set(removeListAtom, shared.source, 'widget-b')
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[getListStorageKey(shared.source, 'widget-b')]).toBe(
      'deleted',
    )
    expect((await store.get(listsStatesMapAtom))[shared.source]).toEqual(stored)
    expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([
      expect.objectContaining({ source: shared.source, widgetAppCode: undefined }),
    ])
  })

  it('keeps the durable marker authoritative with a surviving or partially restored registration', async () => {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    await store.set(addListAtom, widgetList)
    const registrations = store.get(userAddedListsSourcesAtom)
    await store.set(removeListAtom, widgetList.source)
    expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([])
    const saved = await store.get(listsStatesByChainAtom)
    const reopened = createStore()
    reopened.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    // Simulate a crash after the IDB removal but before updating localStorage, or the reverse on re-add.
    reopened.set(userAddedListsSourcesAtom, registrations)
    await reopened.set(listsStatesByChainAtom, saved)
    await reopened.set(upsertListsAtom, CHAIN_ID, [widgetList], false, { sources: reopened.get(allListsSourcesAtom) })
    expect(await reopened.set(addListAtom, widgetList, false)).toBe(false)
    expect(await reopened.get(listsStatesMapAtom)).toEqual({})
    await reopened.set(removeListAtom, widgetList.source, 'widget-a', true)
    expect(
      (await reopened.get(listsStatesByChainAtom))[CHAIN_ID]?.[getListStorageKey(widgetList.source, 'widget-a')],
    ).toBe('deleted')
    expect(await reopened.set(addListAtom, widgetList)).toBe(true)
    expect((await reopened.get(listsStatesMapAtom))[widgetList.source]).toMatchObject({ isEnabled: true })
  })

  it('keeps removed widget RWA metadata for consent without making it selectable', async () => {
    const store = createStore()
    const list = listState(RWA_LIST_SOURCE)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    await store.set(addListAtom, list)
    await store.set(removeListAtom, list.source)
    expect(
      (await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[getListStorageKey(list.source, 'widget-a')],
    ).toMatchObject({ isRemoved: true, isEnabled: false })
    expect((await store.get(rwaTokensAtom)).get(getTokenId(list.list.tokens[0]))).toEqual(list.list.tokens[0])
    expect(await store.get(listsStatesMapAtom)).toEqual({})
    expect(await store.set(addListAtom, list, false)).toBe(false)
    expect(await store.set(addListAtom, list)).toBe(true)
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ isEnabled: true })
  })

  it('enables a reconfigured RWA list but never overrides a registered disabled list or explicit removal', async () => {
    const store = createStore()
    const list = listState(RWA_LIST_SOURCE)
    const owner = 'widget-a'
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: owner })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    expect(await store.set(addListAtom, list, false)).toBe(true)
    await store.set(removeListAtom, list.source, owner, true)
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[getListStorageKey(list.source, owner)]).toMatchObject({
      isEnabled: false,
    })
    expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([])

    expect(await store.set(addListAtom, list, false)).toBe(true)
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ isEnabled: true })
    await store.set(toggleListAtom, list.source)
    expect(await store.set(addListAtom, list, false)).toBe(false)
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ isEnabled: false })

    await store.set(removeListAtom, list.source, owner)
    expect(await store.set(addListAtom, list, false)).toBe(false)
    expect((await store.get(listsStatesMapAtom))[list.source]).toBeUndefined()
  })

  it('keeps a removed widget list removed on automatic import but allows an explicit add', async () => {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    await store.set(addListAtom, widgetList, false)
    await store.set(removeListAtom, widgetList.source)

    expect(store.get(allListsSourcesAtom).some((list) => list.source === widgetList.source)).toBe(false)
    expect(await store.set(addListAtom, widgetList, false)).toBe(false)
    expect(await store.get(listsStatesMapAtom)).toEqual({})

    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-b' })
    expect(await store.set(addListAtom, widgetList, false)).toBe(true)
    expect((await store.get(listsStatesMapAtom))[widgetList.source]).toMatchObject({ widgetAppCode: 'widget-b' })
    await store.set(removeListAtom, widgetList.source, 'widget-b', true)

    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    expect(await store.set(addListAtom, widgetList, true)).toBe(true)
    expect((await store.get(listsStatesMapAtom))[widgetList.source]).toMatchObject({
      isEnabled: true,
      widgetAppCode: 'widget-a',
    })
  })
})

describe('durable list restoration', () => {
  const list = listState(OTHER_LIST_SOURCE)

  async function createRemovedListStore(): Promise<ReturnType<typeof createStore>> {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [CHAIN_ID]: { [list.source]: 'deleted' },
    })
    return store
  }

  it('does not let a concurrent refresh overwrite a newer restoration', async () => {
    const store = await createRemovedListStore()
    await Promise.all([
      store.set(addListAtom, list),
      store.set(upsertListsAtom, CHAIN_ID, [{ ...list, isEnabled: undefined }]),
    ])

    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ isEnabled: true })
    expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toContainEqual(
      expect.objectContaining({ source: list.source }),
    )
  })

  it('does not register or report a failed restore and allows a retry', async () => {
    const store = await createRemovedListStore()
    const storage = jest.spyOn(localForageJotai, 'setItem').mockRejectedValueOnce(new Error('write failed'))
    try {
      await expect(store.set(addListAtom, list)).rejects.toThrow('write failed')
      expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([])
      expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[list.source]).toBe('deleted')
      await store.set(upsertListsAtom, CHAIN_ID, [list])
      expect((await store.get(listsStatesMapAtom))[list.source]).toBeUndefined()
      await expect(store.set(addListAtom, list)).resolves.toBe(true)
      expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ isEnabled: true })
    } finally {
      storage.mockRestore()
    }
  })
})

describe('independent list ownership and queued persistence', () => {
  async function setup(): Promise<ReturnType<typeof createStore>> {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    return store
  }

  it('ignores pre-removal refresh results after a widget list is re-added', async () => {
    const store = await setup()
    const list = listState(OTHER_LIST_SOURCE)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    await store.set(addListAtom, list)
    const captured = store.get(allListsSourcesAtom)
    await store.set(removeListAtom, list.source, 'widget-a')
    const newer = { ...list, list: { ...list.list, name: 'Newer metadata' } }
    await store.set(addListAtom, newer)

    const stale = { ...list, widgetAppCode: 'widget-a', isEnabled: undefined }
    await store.set(upsertListsAtom, CHAIN_ID, [stale], false, { sources: captured })
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ list: newer.list, isEnabled: true })

    const current = store.get(allListsSourcesAtom)
    const fresh = { ...stale, list: { ...newer.list, name: 'Fresh metadata' } }
    await store.set(upsertListsAtom, CHAIN_ID, [fresh], false, { sources: current })
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ list: fresh.list, isEnabled: true })
  })

  it.each([undefined, '', '   '])(
    'rejects automatic list imports without a named owner (%s)',
    async (widgetAppCode) => {
      const store = await setup()
      const list = listState(OTHER_LIST_SOURCE)
      store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode })
      await expect(store.set(addListAtom, list, false)).resolves.toBe(false)
      expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]).toEqual({})
      expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([])
      store.set(environmentAtom, { chainId: CHAIN_ID })
      await expect(store.set(addListAtom, list)).resolves.toBe(true)
    },
  )

  it('explicitly imports a widget URL in the main app without changing either widget', async () => {
    const store = await setup()
    const list = listState(OTHER_LIST_SOURCE)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    await store.set(addListAtom, list)
    await store.set(toggleListAtom, list.source)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-b', selectedLists: [list.source] })
    expect(await store.get(listsStatesMapAtom)).toEqual({})
    await store.set(addListAtom, list, false)
    store.set(environmentAtom, { chainId: CHAIN_ID })
    expect(await store.get(listsStatesMapAtom)).toEqual({})
    await expect(store.set(addListAtom, list)).resolves.toBe(true)
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ isEnabled: true })
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({
      widgetAppCode: 'widget-a',
      isEnabled: false,
    })
    await store.set(removeListAtom, list.source, 'widget-a')
    expect((await store.get(listsStatesMapAtom))[list.source]).toBeUndefined()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-b' })
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({
      widgetAppCode: 'widget-b',
      isEnabled: true,
    })
    store.set(environmentAtom, { chainId: CHAIN_ID })
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({ isEnabled: true })
  })

  it('keeps a disabled-Yield LP import widget-scoped and allows a later shipped LP refresh', async () => {
    const store = await setup()
    const config = LP_TOKEN_LISTS[0]
    const list = listState(config.source)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a', isYieldEnabled: false })
    await store.set(addListAtom, list, false)
    store.set(environmentAtom, { chainId: CHAIN_ID, isYieldEnabled: false })
    expect((await store.get(listsStatesMapAtom))[list.source]).toBeUndefined()
    store.set(environmentAtom, { chainId: CHAIN_ID, isYieldEnabled: true })
    await store.set(upsertListsAtom, CHAIN_ID, [
      { ...list, lpTokenProvider: config.lpTokenProvider, isEnabled: undefined },
    ])
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({
      lpTokenProvider: config.lpTokenProvider,
    })
    expect(
      (await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[getListStorageKey(list.source, 'widget-a')],
    ).toMatchObject({ widgetAppCode: 'widget-a', isEnabled: true })
  })

  it.each(['add', 'remove'])('rolls back state and registrations when %s registration fails', async (operation) => {
    const store = await setup()
    const list = listState(OTHER_LIST_SOURCE)
    if (operation === 'remove') await store.set(addListAtom, list)
    const previous = await store.get(listsStatesByChainAtom)
    const registrations = store.get(userAddedListsSourcesAtom)
    const write = Storage.prototype.setItem
    const storage = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'userAddedTokenListsAtom:v3') {
        storage.mockRestore()
        throw new Error('registration write failed')
      }
      return write.call(this, key, value)
    })
    try {
      const result = operation === 'add' ? store.set(addListAtom, list) : store.set(removeListAtom, list.source)
      await expect(result).rejects.toThrow('registration write failed')
      expect(await store.get(listsStatesByChainAtom)).toEqual(previous)
      expect(store.get(userAddedListsSourcesAtom)).toEqual(registrations)
      const saved = await localForageJotai.getItem<string>('allTokenListsInfoAtom:v10')
      expect(JSON.parse(saved || '{}')).toEqual(JSON.parse(JSON.stringify(previous)))
      expect(JSON.parse(localStorage.getItem('userAddedTokenListsAtom:v3') || '{}')).toEqual(registrations)
      if (operation === 'add') await expect(store.set(addListAtom, list)).resolves.toBe(true)
      else await store.set(removeListAtom, list.source)
    } finally {
      storage.mockRestore()
    }
  })

  it('toggles the captured list and chain even when the environment switches before the queued write', async () => {
    const store = await setup()
    const list = listState(OTHER_LIST_SOURCE)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    await store.set(addListAtom, list)
    store.set(environmentAtom, { chainId: SupportedChainId.BASE, widgetAppCode: 'widget-b' })
    await store.set(addListAtom, list)
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    const first = store.set(toggleListAtom, list.source)
    const second = store.set(toggleListAtom, list.source)
    const third = store.set(toggleListAtom, list.source)
    store.set(environmentAtom, { chainId: SupportedChainId.BASE, widgetAppCode: 'widget-b' })
    await Promise.all([first, second, third])
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({
      isEnabled: true,
      widgetAppCode: 'widget-b',
    })
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    expect((await store.get(listsStatesMapAtom))[list.source]).toMatchObject({
      isEnabled: false,
      widgetAppCode: 'widget-a',
    })
  })
})

describe('per-chain refresh identity', () => {
  it('does not persist a stale response or advance its timestamp after a newer request', async () => {
    const store = createStore()
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    const old = listState(DEFAULT_LIST_SOURCE)
    const fresh = { ...old, list: { ...old.list, name: 'Latest' } }
    const first = store.set(beginListRefreshAtom, CHAIN_ID)
    const other = store.set(beginListRefreshAtom, SupportedChainId.BASE)
    const latest = store.set(beginListRefreshAtom, CHAIN_ID)
    await store.set(upsertListsAtom, CHAIN_ID, [fresh], false, { request: latest })
    const time = store.get(lastUpdateTimeAtom)[CHAIN_ID]
    expect(time).toBeGreaterThan(0)
    await store.set(upsertListsAtom, CHAIN_ID, [old], false, { request: first })
    await store.set(upsertListsAtom, SupportedChainId.BASE, [old], false, { request: other })
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[old.source]).toEqual(fresh)
    expect(store.get(lastUpdateTimeAtom)[CHAIN_ID]).toBe(time)
    expect((await store.get(listsStatesByChainAtom))[SupportedChainId.BASE]?.[old.source]).toEqual(old)
  })

  it('checks request identity at the queued write boundary', async () => {
    const store = createStore()
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    const old = listState(DEFAULT_LIST_SOURCE)
    const first = store.set(beginListRefreshAtom, CHAIN_ID)
    const queued = store.set(upsertListsAtom, CHAIN_ID, [old], false, { request: first })
    const time = store.get(lastUpdateTimeAtom)[CHAIN_ID]
    store.set(beginListRefreshAtom, CHAIN_ID)
    await queued
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]).toEqual({})
    expect(store.get(lastUpdateTimeAtom)[CHAIN_ID]).toBe(time)
  })
})

describe('projected token list content limit', () => {
  function listWithTokens(source: string, count: number): ListState {
    const state = listState(source)
    return { ...state, list: { ...state.list, tokens: Array.from({ length: count }, () => state.list.tokens[0]) } }
  }

  async function setupAtLimit(): Promise<ReturnType<typeof createStore>> {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-a' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    await store.set(addListAtom, listWithTokens(OTHER_LIST_SOURCE, 9_999))
    await store.set(addListAtom, listState(RWA_LIST_SOURCE))
    await store.set(removeListAtom, RWA_LIST_SOURCE)
    return store
  }

  it('restores retained RWA metadata at the exact limit but rejects a larger replacement', async () => {
    const store = await setupAtLimit()
    const list = listState(RWA_LIST_SOURCE)
    const before = await store.get(listsStatesByChainAtom)
    const registrations = store.get(userAddedListsSourcesAtom)

    await expect(store.set(addListAtom, listWithTokens(RWA_LIST_SOURCE, 2))).rejects.toThrow(
      'Token lists content limit exceeded',
    )
    expect(await store.get(listsStatesByChainAtom)).toEqual(before)
    expect(store.get(userAddedListsSourcesAtom)).toEqual(registrations)
    expect(await store.set(addListAtom, list)).toBe(true)
    expect((await store.get(listsStatesMapAtom))[RWA_LIST_SOURCE]).toMatchObject({ isEnabled: true })
  })

  it('does not subtract another widget’s copy of the same source', async () => {
    const store = await setupAtLimit()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-b' })
    await expect(store.set(addListAtom, listState(RWA_LIST_SOURCE))).rejects.toThrow(
      'Token lists content limit exceeded',
    )
    expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]?.some((list) => list.widgetAppCode === 'widget-b')).toBe(
      false,
    )
  })

  it('checks concurrent additions against the latest queued state', async () => {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    await store.set(addListAtom, listWithTokens(OTHER_LIST_SOURCE, 9_999))
    const first = store.set(addListAtom, listState('https://example.com/first.json'))
    const second = store.set(addListAtom, listState('https://example.com/second.json'))
    await expect(first).resolves.toBe(true)
    await expect(second).rejects.toThrow('Token lists content limit exceeded')
  })
})
