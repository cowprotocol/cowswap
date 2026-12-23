import { createStore } from 'jotai'

import { atomWithIdbStorage, localForageJotai } from '@cowprotocol/core'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { migrateTokenListsWithRetry } from './tokenListsMigrations'

const V9_KEY = 'allTokenListsInfoAtom:v9'
const V10_KEY = 'allTokenListsInfoAtom:v10'
const SOURCE = 'https://example.com/removed.json'

describe('token list migration recovery', () => {
  beforeEach(async () => {
    await localForageJotai.clear()
  })

  afterEach(async () => {
    jest.restoreAllMocks()
    await localForageJotai.clear()
  })

  it('recovers the mounted storage read after repeated migration read failures without exposing defaults', async () => {
    const previous = { [SupportedChainId.MAINNET]: { [SOURCE]: 'deleted' } }
    await localForageJotai.setItem(V9_KEY, JSON.stringify(previous))
    jest
      .spyOn(localForageJotai, 'getItem')
      .mockRejectedValueOnce(new Error('temporary read failure'))
      .mockRejectedValueOnce(new Error('still unavailable'))

    const store = createStore()
    const persisted = atomWithIdbStorage(V10_KEY, {}, migrateTokenListsWithRetry())
    const unsubscribe = store.sub(persisted, () => undefined)
    try {
      await expect(store.get(persisted)).resolves.toEqual(previous)
      expect(await localForageJotai.getItem(V9_KEY)).toEqual(JSON.stringify(previous))
      expect(await localForageJotai.getItem(V10_KEY)).toEqual(JSON.stringify(previous))
      await store.set(persisted, { ...previous, [SupportedChainId.BASE]: {} })
      expect(await localForageJotai.getItem(V10_KEY)).toEqual(
        JSON.stringify({ ...previous, [SupportedChainId.BASE]: {} }),
      )
    } finally {
      unsubscribe()
    }
  })
})
