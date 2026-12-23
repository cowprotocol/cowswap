import { createStore } from 'jotai'

import { localForageJotai } from '@cowprotocol/core'
import { getTokenId, mapSupportedNetworks, SupportedChainId } from '@cowprotocol/cow-sdk'

import { rwaTokensAtom } from './rwaTokensAtom'
import { addListAtom, removeListAtom, upsertListsAtom } from './tokenListsActionsAtom'
import {
  allListsSourcesAtom,
  listsStatesByChainAtom,
  listsStatesMapAtom,
  userAddedListsSourcesAtom,
} from './tokenListsStateAtom'

import { DEFAULT_TOKENS_LISTS } from '../../const/tokensLists'
import { ListState } from '../../types'
import { getMissingRwaLists } from '../../updaters/RwaTokensListsUpdater/getMissingRwaLists'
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
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]).toEqual({ [defaultList.source]: defaultList })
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
