import { createStore, Provider } from 'jotai'
import { Suspense } from 'react'

import { mapSupportedNetworks, SupportedChainId } from '@cowprotocol/cow-sdk'

import { act, render, waitFor } from '@testing-library/react'

import { environmentAtom } from '../../state/environmentAtom'
import { addListAtom, removeListAtom } from '../../state/tokenLists/tokenListsActionsAtom'
import {
  listsStatesByChainAtom,
  listsStatesMapAtom,
  userAddedListsSourcesAtom,
} from '../../state/tokenLists/tokenListsStateAtom'
import { ListState } from '../../types'
import { getListStorageKey } from '../../utils/getSourceAsKey'

import { WidgetTokensListsUpdater } from '.'

const CHAIN_ID = SupportedChainId.MAINNET
const SOURCE = 'https://example.com/widget-list.json'
const mockFetchedList: ListState = {
  source: SOURCE,
  list: {
    name: 'Widget test list',
    timestamp: '2024-01-01T00:00:00Z',
    version: { major: 1, minor: 0, patch: 0 },
    tokens: [],
  },
}
const mockFetchedLists = [mockFetchedList]

jest.mock('swr', () => ({
  __esModule: true,
  default: ([, sources]: [string, string[] | undefined]) => ({
    data: sources?.includes(mockFetchedList.source) ? mockFetchedLists : null,
  }),
}))

jest.mock('../WidgetVirtualListUpdater', () => ({
  WidgetVirtualListUpdater: () => null,
}))

describe('WidgetTokensListsUpdater removal persistence', () => {
  it.each([undefined, '', '   '])('does not import another widget list without a named owner (%s)', async (appCode) => {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-test' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    await store.set(addListAtom, mockFetchedList)
    const onAddList = jest.fn()
    const onTokenListAddingError = jest.fn()
    await act(async () => {
      render(
        <Provider store={store}>
          <Suspense fallback={null}>
            <WidgetTokensListsUpdater
              appCode={appCode}
              tokenLists={[SOURCE]}
              onAddList={onAddList}
              onRemoveList={jest.fn()}
              onTokenListAddingError={onTokenListAddingError}
            />
          </Suspense>
        </Provider>,
      )
    })
    await waitFor(() => expect(store.get(environmentAtom).selectedLists).toEqual([SOURCE]))
    expect(store.get(environmentAtom).widgetAppCode).toBe(appCode)
    expect((await store.get(listsStatesByChainAtom))[CHAIN_ID]?.[SOURCE]).toBeUndefined()
    expect(store.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([
      expect.objectContaining({ source: SOURCE, widgetAppCode: 'widget-test' }),
    ])
    expect(onAddList).not.toHaveBeenCalled()
    expect(onTokenListAddingError).not.toHaveBeenCalled()
  })

  it('does not restore a removed configured list on remount', async () => {
    const store = createStore()
    store.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-test' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))

    const onAddList = jest.fn()
    const onTokenListAddingError = jest.fn()
    const onRemoveList = jest.fn()
    const mount = (currentStore: ReturnType<typeof createStore>): ReturnType<typeof render> =>
      render(
        <Provider store={currentStore}>
          <Suspense fallback={null}>
            <WidgetTokensListsUpdater
              appCode="widget-test"
              tokenLists={[SOURCE]}
              onAddList={onAddList}
              onRemoveList={onRemoveList}
              onTokenListAddingError={onTokenListAddingError}
            />
          </Suspense>
        </Provider>,
      )

    const view = mount(store)
    await waitFor(() => expect(onAddList).toHaveBeenCalledTimes(1))
    expect((await store.get(listsStatesMapAtom))[SOURCE]).toMatchObject({ isEnabled: true })

    await act(async () => {
      await store.set(removeListAtom, SOURCE)
    })
    view.unmount()

    onAddList.mockClear()
    const reopenedStore = createStore()
    reopenedStore.set(environmentAtom, { chainId: CHAIN_ID, widgetAppCode: 'widget-test' })
    await act(async () => {
      mount(reopenedStore)
    })
    await waitFor(async () =>
      expect(
        (await reopenedStore.get(listsStatesByChainAtom))[CHAIN_ID]?.[getListStorageKey(SOURCE, 'widget-test')],
      ).toBe('deleted'),
    )
    expect(reopenedStore.get(userAddedListsSourcesAtom)[CHAIN_ID]).toEqual([])
    expect((await reopenedStore.get(listsStatesMapAtom))[SOURCE]).toBeUndefined()
    expect(onAddList).not.toHaveBeenCalled()
    expect(onTokenListAddingError).not.toHaveBeenCalled()
  })
})
