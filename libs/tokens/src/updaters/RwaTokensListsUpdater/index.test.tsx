import { createStore, Provider } from 'jotai'
import { Suspense } from 'react'

import { localForageJotai } from '@cowprotocol/core'
import { mapSupportedNetworks, SupportedChainId } from '@cowprotocol/cow-sdk'

import { act, render, waitFor } from '@testing-library/react'

import { getMissingRwaLists } from './getMissingRwaLists'

import { listsStatesByChainAtom } from '../../state/tokenLists/tokenListsStateAtom'
import { ListSourceConfig, ListState } from '../../types'

import { RwaTokensListsUpdater } from '.'

let mockFetcher: (() => Promise<boolean>) | undefined
jest.mock('swr', () => ({
  __esModule: true,
  default: (key: unknown, fetcher: () => Promise<boolean>) => {
    if (key) mockFetcher = fetcher
    return {}
  },
}))
jest.mock('../../services/fetchTokenList', () => ({
  fetchTokenList: async (config: ListSourceConfig): Promise<ListState> => ({
    ...config,
    list: {
      name: config.source,
      timestamp: '2024-01-01T00:00:00Z',
      version: { major: 1, minor: 0, patch: 0 },
      tokens: [],
    },
  }),
}))

describe('RwaTokensListsUpdater', () => {
  it('persists other chains when a write fails and exposes the failure for SWR retry', async () => {
    const store = createStore()
    const missing = getMissingRwaLists(mapSupportedNetworks({}))
    await store.set(listsStatesByChainAtom, mapSupportedNetworks({}))
    mockFetcher = undefined
    await act(async () => {
      render(
        <Provider store={store}>
          <Suspense fallback={null}>
            <RwaTokensListsUpdater />
          </Suspense>
        </Provider>,
      )
    })
    await waitFor(() => expect(mockFetcher).toBeDefined())
    const firstFetcher = mockFetcher
    const storage = jest.spyOn(localForageJotai, 'setItem').mockRejectedValueOnce(new Error('storage failed'))
    try {
      await act(async () => {
        await expect(firstFetcher?.()).rejects.toThrow('storage failed')
      })
      const remaining = getMissingRwaLists(await store.get(listsStatesByChainAtom))
      expect(remaining).toHaveLength(1)
      expect(remaining[0].chainId).toBe(missing[0].chainId)
      expect((await store.get(listsStatesByChainAtom))[SupportedChainId.BASE]).not.toEqual({})
      await act(async () => {
        await expect(mockFetcher?.()).resolves.toBe(true)
      })
      expect(getMissingRwaLists(await store.get(listsStatesByChainAtom))).toEqual([])
    } finally {
      storage.mockRestore()
    }
  })
})
