import { localForageJotai } from '@cowprotocol/core'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { migrateRetiredTokenLists } from './migrateRetiredTokenLists'

import { ListState } from '../../types'
import { getListStorageKey } from '../../utils/getSourceAsKey'

const mockStorage = new Map<string, string>()

jest.mock('@cowprotocol/core', () => ({
  ...jest.requireActual('@cowprotocol/core'),
  localForageJotai: {
    getItem: jest.fn(async (key: string) => mockStorage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStorage.set(key, value)
    }),
    removeItem: jest.fn(async (key: string) => {
      mockStorage.delete(key)
    }),
  },
}))

const V6_KEY = 'allTokenListsInfoAtom:v6'
const V7_KEY = 'allTokenListsInfoAtom:v7'
const V8_KEY = 'allTokenListsInfoAtom:v8'
const V9_KEY = 'allTokenListsInfoAtom:v9'
const LATEST_KEY = 'allTokenListsInfoAtom:v10'

const RETIRED_SOURCE = 'https://files.cow.fi/token-lists/NearSolana.json'
const RENAMED_SOURCE = 'https://files.cow.fi/token-lists/SolanaDefault.json'
const LIVE_SOURCE = 'https://files.cow.fi/token-lists/CowSwap.1000000001.json'
const RETIRED_RWA_SOURCE = 'https://files.cow.fi/token-lists/Rwa.1000000001.json'
const RETIRED_PINNED_RWA_SOURCE = `https://raw.githubusercontent.com/backed-fi/cowswap-xstocks-tokenlist/${'c'.repeat(40)}/tokenlist.json`
const LIVE_RWA_SOURCE = 'https://files.cow.fi/token-lists/CoinGeckoRwa.1000000001.json'

function listState(source: string): ListState {
  return {
    source,
    priority: 1,
    isEnabled: true,
    list: {
      name: source,
      timestamp: '2024-01-01T00:00:00Z',
      version: { major: 1, minor: 0, patch: 0 },
      tokens: [],
    },
  }
}

function readMigrated(): Record<string, Record<string, ListState | 'deleted'>> {
  return JSON.parse(mockStorage.get(LATEST_KEY) as string)
}

describe('migrateRetiredTokenLists', () => {
  beforeEach(() => {
    mockStorage.clear()
  })

  it('carries v6 custom lists through the same scoped migration and drops the old CDN sources', async () => {
    const oldCdn = 'https://raw.githubusercontent.com/cowprotocol/token-lists/main/src/public/CoinGecko.1.json'
    const widget = { ...listState(LIVE_SOURCE), widgetAppCode: 'widget-a', isEnabled: false }
    mockStorage.set(
      V6_KEY,
      JSON.stringify({
        [SupportedChainId.SOLANA]: { [oldCdn]: listState(oldCdn), [LIVE_SOURCE]: widget, [LIVE_RWA_SOURCE]: 'deleted' },
      }),
    )

    await migrateRetiredTokenLists()
    expect(readMigrated()[SupportedChainId.SOLANA]).toEqual({
      [getListStorageKey(LIVE_SOURCE, 'widget-a')]: widget,
      [LIVE_RWA_SOURCE]: 'deleted',
    })
    expect(mockStorage.has(V6_KEY)).toBe(false)
  })

  it('preserves the full converted v6 snapshot when its first copy fails', async () => {
    mockStorage.set(
      V6_KEY,
      JSON.stringify({
        [SupportedChainId.SOLANA]: { [RETIRED_SOURCE]: listState(RETIRED_SOURCE), [LIVE_SOURCE]: 'deleted' },
      }),
    )
    jest.mocked(localForageJotai.setItem).mockRejectedValueOnce(new Error('storage unavailable'))
    const fallback = await migrateRetiredTokenLists()
    expect(JSON.parse(fallback || '{}')[SupportedChainId.SOLANA]).toEqual({ [LIVE_SOURCE]: 'deleted' })
    expect(mockStorage.has(V6_KEY)).toBe(true)
    expect(mockStorage.has(LATEST_KEY)).toBe(false)
    await migrateRetiredTokenLists()
    expect(mockStorage.get(LATEST_KEY)).toBe(fallback)
  })

  it('drops retired and renamed sources while keeping the rest', async () => {
    mockStorage.set(
      V7_KEY,
      JSON.stringify({
        [SupportedChainId.SOLANA]: {
          [RETIRED_SOURCE]: listState(RETIRED_SOURCE),
          [RENAMED_SOURCE]: listState(RENAMED_SOURCE),
          [LIVE_SOURCE]: listState(LIVE_SOURCE),
        },
      }),
    )

    await migrateRetiredTokenLists()

    expect(Object.keys(readMigrated()[SupportedChainId.SOLANA])).toEqual([LIVE_SOURCE])
    expect(mockStorage.has(V7_KEY)).toBe(false)
    expect(mockStorage.has(V8_KEY)).toBe(false)
  })

  it('drops the retired RWA lists, whatever commit they are pinned to', async () => {
    mockStorage.set(
      V8_KEY,
      JSON.stringify({
        [SupportedChainId.SOLANA]: {
          [RETIRED_RWA_SOURCE]: listState(RETIRED_RWA_SOURCE),
          [LIVE_RWA_SOURCE]: listState(LIVE_RWA_SOURCE),
        },
        [SupportedChainId.MAINNET]: {
          [RETIRED_PINNED_RWA_SOURCE]: listState(RETIRED_PINNED_RWA_SOURCE),
        },
      }),
    )

    await migrateRetiredTokenLists()

    expect(Object.keys(readMigrated()[SupportedChainId.SOLANA])).toEqual([LIVE_RWA_SOURCE])
    expect(readMigrated()[SupportedChainId.MAINNET]).toEqual({})
    expect(mockStorage.has(V8_KEY)).toBe(false)
  })

  it('carries v7 state through every step', async () => {
    mockStorage.set(
      V7_KEY,
      JSON.stringify({
        [SupportedChainId.SOLANA]: {
          [RETIRED_SOURCE]: listState(RETIRED_SOURCE),
          [RETIRED_RWA_SOURCE]: listState(RETIRED_RWA_SOURCE),
          [LIVE_SOURCE]: listState(LIVE_SOURCE),
        },
      }),
    )

    await migrateRetiredTokenLists()

    expect(Object.keys(readMigrated()[SupportedChainId.SOLANA])).toEqual([LIVE_SOURCE])
  })

  // Sources are stored verbatim while `getSourceAsKey` lower-cases, so matching has to go through it
  it('matches a retired source regardless of casing', async () => {
    const upperCased = RETIRED_SOURCE.toUpperCase()

    mockStorage.set(V7_KEY, JSON.stringify({ [SupportedChainId.SOLANA]: { [upperCased]: listState(upperCased) } }))

    await migrateRetiredTokenLists()

    expect(readMigrated()[SupportedChainId.SOLANA]).toEqual({})
  })

  it('keeps entries marked as deleted, so a list the user removed does not come back', async () => {
    mockStorage.set(V7_KEY, JSON.stringify({ [SupportedChainId.MAINNET]: { [LIVE_SOURCE]: 'deleted' } }))

    await migrateRetiredTokenLists()

    expect(readMigrated()[SupportedChainId.MAINNET]).toEqual({ [LIVE_SOURCE]: 'deleted' })
  })

  // An older build, or a tab still running one, writes an old key again after the migration already ran.
  // Migrating it a second time would put that stale state over everything changed since.
  it.each([V6_KEY, V7_KEY, V8_KEY])(
    'leaves the latest state untouched when an older build has recreated %s',
    async (oldKey) => {
      const alreadyMigrated = { [SupportedChainId.SOLANA]: { [LIVE_SOURCE]: listState(LIVE_SOURCE) } }

      mockStorage.set(LATEST_KEY, JSON.stringify(alreadyMigrated))
      mockStorage.set(
        oldKey,
        JSON.stringify({ [SupportedChainId.SOLANA]: { [RETIRED_SOURCE]: listState(RETIRED_SOURCE) } }),
      )

      await migrateRetiredTokenLists()

      expect(readMigrated()).toEqual(alreadyMigrated)
      expect(mockStorage.has(oldKey)).toBe(true)
      expect(mockStorage.has(oldKey === V7_KEY ? V8_KEY : V7_KEY)).toBe(false)
    },
  )

  describe('with a cross-tab lock', () => {
    let queue: Promise<unknown>

    beforeEach(() => {
      queue = Promise.resolve()

      Object.defineProperty(navigator, 'locks', {
        configurable: true,
        value: {
          request: jest.fn((_name: string, run: () => Promise<void>) => {
            const result = queue.then(run)
            queue = result
            return result
          }),
        },
      })
    })

    afterEach(() => {
      Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined })
    })

    it('lets only the first of two concurrent tabs write the migrated state', async () => {
      mockStorage.set(V8_KEY, JSON.stringify({ [SupportedChainId.SOLANA]: { [LIVE_SOURCE]: listState(LIVE_SOURCE) } }))

      const setItem = jest.requireMock('@cowprotocol/core').localForageJotai.setItem as jest.Mock
      setItem.mockClear()

      await Promise.all([migrateRetiredTokenLists(), migrateRetiredTokenLists()])

      expect(setItem.mock.calls.filter(([key]) => key === LATEST_KEY)).toHaveLength(1)
    })
  })

  it('migrates widget entries to owner-specific keys without losing preferences', async () => {
    const widget = { ...listState(LIVE_SOURCE), widgetAppCode: 'widget-a', isEnabled: false }
    mockStorage.set(
      V9_KEY,
      JSON.stringify({
        [SupportedChainId.SOLANA]: {
          [LIVE_SOURCE]: widget,
          [LIVE_RWA_SOURCE]: 'deleted',
        },
      }),
    )
    await migrateRetiredTokenLists()
    expect(readMigrated()[SupportedChainId.SOLANA]).toEqual({
      [getListStorageKey(LIVE_SOURCE, 'widget-a')]: widget,
      [LIVE_RWA_SOURCE]: 'deleted',
    })
    expect(JSON.parse(mockStorage.get(V9_KEY) || '{}')[SupportedChainId.SOLANA]).toEqual({
      [LIVE_SOURCE]: widget,
      [LIVE_RWA_SOURCE]: 'deleted',
    })
  })

  it('returns the complete converted snapshot when v10 cannot be written and retries on the next load', async () => {
    const widget = { ...listState(LIVE_SOURCE), widgetAppCode: 'widget-a', isEnabled: false }
    const old = JSON.stringify({ [SupportedChainId.SOLANA]: { [LIVE_SOURCE]: widget, [LIVE_RWA_SOURCE]: 'deleted' } })
    mockStorage.set(V9_KEY, old)
    jest.mocked(localForageJotai.setItem).mockRejectedValueOnce(new Error('storage unavailable'))

    const fallback = await migrateRetiredTokenLists()
    expect(JSON.parse(fallback || '{}')[SupportedChainId.SOLANA]).toEqual({
      [getListStorageKey(LIVE_SOURCE, 'widget-a')]: widget,
      [LIVE_RWA_SOURCE]: 'deleted',
    })
    expect(mockStorage.get(V9_KEY)).toBe(old)
    expect(mockStorage.has(LATEST_KEY)).toBe(false)

    await migrateRetiredTokenLists()
    expect(mockStorage.get(LATEST_KEY)).toBe(fallback)
    expect(mockStorage.get(V9_KEY)).toBe(old)
  })

  it.each([V7_KEY, V8_KEY])('continues to v10 if cleanup of %s fails after copying', async (oldKey) => {
    const old = JSON.stringify({ [SupportedChainId.SOLANA]: { [LIVE_SOURCE]: listState(LIVE_SOURCE) } })
    mockStorage.set(oldKey, old)
    jest.mocked(localForageJotai.removeItem).mockRejectedValueOnce(new Error('cleanup failed'))

    await expect(migrateRetiredTokenLists()).resolves.toBeUndefined()
    expect(mockStorage.get(oldKey)).toBe(old)
    expect(readMigrated()[SupportedChainId.SOLANA]).toEqual({ [LIVE_SOURCE]: listState(LIVE_SOURCE) })
    expect(mockStorage.has(V9_KEY)).toBe(true)
  })

  it.each([V7_KEY, V8_KEY])('converts preferences in memory if copying %s fails', async (oldKey) => {
    const widget = { ...listState(LIVE_SOURCE), widgetAppCode: 'widget-a', isEnabled: false }
    const old = JSON.stringify({
      [SupportedChainId.SOLANA]: { [LIVE_SOURCE]: widget, [RETIRED_RWA_SOURCE]: listState(RETIRED_RWA_SOURCE) },
    })
    mockStorage.set(oldKey, old)
    jest.mocked(localForageJotai.setItem).mockRejectedValueOnce(new Error('write failed'))
    const fallback = await migrateRetiredTokenLists()
    expect(JSON.parse(fallback || '{}')[SupportedChainId.SOLANA]).toEqual({
      [getListStorageKey(LIVE_SOURCE, 'widget-a')]: widget,
    })
    expect(mockStorage.get(oldKey)).toBe(old)
    expect(mockStorage.has(LATEST_KEY)).toBe(false)
    await migrateRetiredTokenLists()
    expect(mockStorage.get(LATEST_KEY)).toBe(fallback)
  })

  it('does not overwrite existing v10 preferences with the rollback snapshot', async () => {
    const old = JSON.stringify({ [SupportedChainId.SOLANA]: { [LIVE_SOURCE]: 'deleted' } })
    const latest = JSON.stringify({ [SupportedChainId.SOLANA]: { [LIVE_SOURCE]: listState(LIVE_SOURCE) } })
    mockStorage.set(V9_KEY, old)
    mockStorage.set(LATEST_KEY, latest)
    await migrateRetiredTokenLists()
    expect(mockStorage.get(V9_KEY)).toBe(old)
    expect(mockStorage.get(LATEST_KEY)).toBe(latest)
  })

  it('does nothing when there is no old state to migrate', async () => {
    await migrateRetiredTokenLists()

    expect(mockStorage.size).toBe(0)
  })

  // A half-written or hand-edited value must not take the whole lists state down with it
  it.each([
    ['a chain map that is a string', { [SupportedChainId.MAINNET]: 'broken' }],
    ['a list entry that is a number', { [SupportedChainId.MAINNET]: { [LIVE_SOURCE]: 1 } }],
    ['a root that is an array', [listState(LIVE_SOURCE)]],
  ])('leaves v8 in place when it holds %s', async (_, stored) => {
    const storedRaw = JSON.stringify(stored)
    mockStorage.set(V8_KEY, storedRaw)

    await migrateRetiredTokenLists()

    expect(mockStorage.get(V8_KEY)).toBe(storedRaw)
    expect(mockStorage.has(LATEST_KEY)).toBe(false)
  })

  it('leaves v7 in place when it cannot be parsed', async () => {
    mockStorage.set(V7_KEY, 'not json')

    await migrateRetiredTokenLists()

    expect(mockStorage.has(V8_KEY)).toBe(false)
    expect(mockStorage.has(LATEST_KEY)).toBe(false)
    expect(mockStorage.get(V7_KEY)).toBe('not json')
  })
})
