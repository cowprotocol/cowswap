import { createStore } from 'jotai'

import { getAddressKey, getTokenId, mapSupportedNetworks, SupportedChainId, TokenId } from '@cowprotocol/cow-sdk'

import { RwaToken, rwaConsentTokenIdsAtom, rwaTokensAtom } from './rwaTokensAtom'
import { upsertListsAtom } from './tokenListsActionsAtom'
import { listsStatesByChainAtom, userAddedListsSourcesAtom } from './tokenListsStateAtom'
import { xstockTokenAddressesAtom } from './xstockTokenAddressesAtom'

import { DEFAULT_TOKENS_LISTS } from '../../const/tokensLists'
import { ListSourceConfig, ListState, StoredListState, TokenListsByChainState } from '../../types'
import { getMissingRwaLists } from '../../updaters/RwaTokensListsUpdater/getMissingRwaLists'
import { getListStorageKey } from '../../utils/getSourceAsKey'
import { environmentAtom } from '../environmentAtom'

const OTHER_LIST_SOURCE = 'https://example.com/tokenlist.json'
const MAINNET_RWA_ADDRESS = '0x1234567890123456789012345678901234567890'
const BASE_RWA_ADDRESS = '0x3234567890123456789012345678901234567890'
const OTHER_ADDRESS = '0x2234567890123456789012345678901234567890'

function createListState(source: string, tokens: RwaToken[]): ListState {
  return {
    source,
    list: {
      name: 'Test list',
      timestamp: '2024-01-01T00:00:00Z',
      version: { major: 1, minor: 0, patch: 0 },
      tokens,
    },
  }
}

async function getRwaTokenIds(state: Partial<TokenListsByChainState>): Promise<TokenId[]> {
  const store = createStore()

  store.set(environmentAtom, { chainId: SupportedChainId.MAINNET })
  store.set(listsStatesByChainAtom, { ...mapSupportedNetworks({}), ...state })

  return [...(await store.get(rwaTokensAtom)).keys()]
}

function rwaListSource(chainId: SupportedChainId): string {
  return (DEFAULT_TOKENS_LISTS[chainId] || []).filter((list) => list.category === 'RWA')[0].source
}

function token(chainId: SupportedChainId, address: string): RwaToken {
  return { chainId, address, name: 'Token', symbol: 'TKN', decimals: 18 }
}

describe('rwaTokensAtom', () => {
  it('collects the RWA list tokens of every chain, not only the current one', async () => {
    const mainnetSource = rwaListSource(SupportedChainId.MAINNET)
    const baseSource = rwaListSource(SupportedChainId.BASE)

    const ids = await getRwaTokenIds({
      [SupportedChainId.MAINNET]: {
        [mainnetSource]: createListState(mainnetSource, [token(SupportedChainId.MAINNET, MAINNET_RWA_ADDRESS)]),
      },
      [SupportedChainId.BASE]: {
        [baseSource]: createListState(baseSource, [token(SupportedChainId.BASE, BASE_RWA_ADDRESS)]),
      },
    })

    expect(ids).toEqual([
      getTokenId({ chainId: SupportedChainId.MAINNET, address: MAINNET_RWA_ADDRESS }),
      getTokenId({ chainId: SupportedChainId.BASE, address: BASE_RWA_ADDRESS }),
    ])
  })

  it('keys tokens by their own chain, so the same address on another chain is not an RWA', async () => {
    const baseSource = rwaListSource(SupportedChainId.BASE)

    const ids = await getRwaTokenIds({
      [SupportedChainId.BASE]: {
        [baseSource]: createListState(baseSource, [token(SupportedChainId.BASE, BASE_RWA_ADDRESS)]),
      },
    })

    expect(ids).not.toContain(getTokenId({ chainId: SupportedChainId.MAINNET, address: BASE_RWA_ADDRESS }))
  })

  it('uses a current standalone snapshot instead of stale removed widget metadata', async () => {
    const source = rwaListSource(SupportedChainId.MAINNET)
    const widget: StoredListState = {
      ...createListState(source, [token(SupportedChainId.MAINNET, MAINNET_RWA_ADDRESS)]),
      widgetAppCode: 'widget-a',
      isEnabled: false,
      isRemoved: true,
    }
    const scoped = getListStorageKey(source, 'widget-a')
    expect(
      await getRwaTokenIds({
        [SupportedChainId.MAINNET]: {
          [scoped]: widget,
          [source]: { ...createListState(source, []), isEnabled: false },
        },
      }),
    ).toEqual([])
    expect(
      await getRwaTokenIds({
        [SupportedChainId.MAINNET]: { [scoped]: widget },
      }),
    ).toEqual([getTokenId({ chainId: SupportedChainId.MAINNET, address: MAINNET_RWA_ADDRESS })])
  })

  it.each([true, false])('includes tokens from an active widget registration (enabled=%s)', async (enabled) => {
    const store = createStore()
    const source = rwaListSource(SupportedChainId.MAINNET)
    const globalToken = token(SupportedChainId.MAINNET, MAINNET_RWA_ADDRESS)
    const widgetToken = token(SupportedChainId.MAINNET, OTHER_ADDRESS)
    const widget = {
      ...createListState(source, [{ ...globalToken, name: 'Stale name' }, widgetToken]),
      widgetAppCode: 'widget-a',
      isEnabled: enabled,
    }
    const registration: ListSourceConfig = { source, widgetAppCode: 'widget-a' }
    store.set(environmentAtom, { chainId: SupportedChainId.BASE, widgetAppCode: 'widget-a' })
    store.set(userAddedListsSourcesAtom, { ...mapSupportedNetworks([]), [SupportedChainId.MAINNET]: [registration] })
    await store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [SupportedChainId.MAINNET]: {
        [getListStorageKey(source, 'widget-a')]: widget,
        [source]: { ...createListState(source, [globalToken]), isEnabled: false },
      },
    })

    const tokens = await store.get(rwaTokensAtom)
    expect(tokens.get(getTokenId(widgetToken))).toEqual(widgetToken)
    expect(tokens.get(getTokenId(globalToken))).toEqual(globalToken)

    // The same widget snapshot is not authoritative for a different app or a removed registration.
    store.set(environmentAtom, { chainId: SupportedChainId.BASE, widgetAppCode: 'widget-b' })
    expect((await store.get(rwaTokensAtom)).has(getTokenId(widgetToken))).toBe(false)
    expect((await store.get(rwaConsentTokenIdsAtom)).has(getTokenId(widgetToken))).toBe(true)
    store.set(environmentAtom, { chainId: SupportedChainId.BASE, widgetAppCode: 'widget-a' })
    await store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [SupportedChainId.MAINNET]: {
        [getListStorageKey(source, 'widget-a')]: { ...widget, isEnabled: false, isRemoved: true },
        [source]: createListState(source, [globalToken]),
      },
    })
    expect((await store.get(rwaTokensAtom)).has(getTokenId(widgetToken))).toBe(false)
    expect((await store.get(rwaConsentTokenIdsAtom)).has(getTokenId(widgetToken))).toBe(true)
  })

  it('protects enabled legacy widget lists even if their registration is not available', async () => {
    const store = createStore()
    const source = rwaListSource(SupportedChainId.MAINNET)
    const widgetToken = token(SupportedChainId.MAINNET, OTHER_ADDRESS)
    store.set(environmentAtom, { chainId: SupportedChainId.MAINNET, widgetAppCode: 'widget-a' })
    store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
    await store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [SupportedChainId.MAINNET]: {
        [getListStorageKey(source, 'widget-a')]: {
          ...createListState(source, [widgetToken]),
          widgetAppCode: 'widget-a',
          isEnabled: true,
        },
        [source]: createListState(source, []),
      },
    })
    expect((await store.get(rwaTokensAtom)).get(getTokenId(widgetToken))).toEqual(widgetToken)
  })

  it('ignores non-RWA lists and deleted RWA lists', async () => {
    const mainnetSource = rwaListSource(SupportedChainId.MAINNET)

    const ids = await getRwaTokenIds({
      [SupportedChainId.MAINNET]: {
        [mainnetSource]: 'deleted',
        [OTHER_LIST_SOURCE]: createListState(OTHER_LIST_SOURCE, [token(SupportedChainId.MAINNET, OTHER_ADDRESS)]),
      },
    })

    expect(ids).toEqual([])
  })
})

describe('rwaConsentTokenIdsAtom', () => {
  it.each([false, true])(
    'retains legacy widget membership after standalone backfill (removed=%s)',
    async (isRemoved) => {
      const store = createStore()
      const chainId = SupportedChainId.MAINNET
      const source = rwaListSource(chainId)
      const legacyToken = { ...token(chainId, MAINNET_RWA_ADDRESS), extensions: { issuer: 'xStocks' } }
      const sharedToken = { ...token(chainId, OTHER_ADDRESS), extensions: { issuer: 'xStocks' } }
      const currentToken = { ...sharedToken, extensions: { issuer: 'Ondo Finance' } }
      const widget: StoredListState = {
        ...createListState(source, [legacyToken, sharedToken]),
        widgetAppCode: 'widget-a',
        isEnabled: !isRemoved,
        isRemoved,
      }
      store.set(environmentAtom, { chainId })
      store.set(userAddedListsSourcesAtom, mapSupportedNetworks([]))
      await store.set(listsStatesByChainAtom, {
        ...mapSupportedNetworks({}),
        [chainId]: { [getListStorageKey(source, 'widget-a')]: widget },
      })

      const knownIds = new Set([getTokenId(legacyToken), getTokenId(sharedToken)])
      expect(await store.get(rwaConsentTokenIdsAtom)).toEqual(knownIds)
      expect(getMissingRwaLists(await store.get(listsStatesByChainAtom))).toContainEqual({
        chainId,
        list: expect.objectContaining({ source }),
      })

      // A migrated widget snapshot leaves the standalone slot empty until backfill completes.
      await store.set(upsertListsAtom, chainId, [{ ...createListState(source, [currentToken]), isEnabled: false }])
      expect(await store.get(rwaConsentTokenIdsAtom)).toEqual(knownIds)
      expect((await store.get(rwaTokensAtom)).get(getTokenId(sharedToken))).toEqual(currentToken)
      expect((await store.get(rwaTokensAtom)).has(getTokenId(legacyToken))).toBe(false)
      expect(await store.get(xstockTokenAddressesAtom)).toEqual(new Set())

      store.set(environmentAtom, { chainId, widgetAppCode: 'widget-b' })
      expect(await store.get(rwaConsentTokenIdsAtom)).toEqual(knownIds)
      expect(await store.get(xstockTokenAddressesAtom)).toEqual(new Set())
      store.set(environmentAtom, { chainId, widgetAppCode: 'widget-a' })
      expect(await store.get(rwaConsentTokenIdsAtom)).toEqual(knownIds)
      expect(await store.get(xstockTokenAddressesAtom)).toEqual(
        new Set(isRemoved ? [] : [getAddressKey(legacyToken.address)]),
      )
    },
  )

  it('classifies cross-chain tokens without including non-RWA lists or metadata-free deletion markers', async () => {
    const store = createStore()
    const mainnet = SupportedChainId.MAINNET
    const base = SupportedChainId.BASE
    const baseSource = rwaListSource(base)
    const destinationToken = token(base, BASE_RWA_ADDRESS)
    store.set(environmentAtom, { chainId: mainnet, widgetAppCode: 'widget-a' })
    await store.set(listsStatesByChainAtom, {
      ...mapSupportedNetworks({}),
      [mainnet]: {
        [rwaListSource(mainnet)]: 'deleted',
        [OTHER_LIST_SOURCE]: createListState(OTHER_LIST_SOURCE, [token(mainnet, OTHER_ADDRESS)]),
      },
      [base]: {
        [getListStorageKey(baseSource, 'widget-b')]: {
          ...createListState(baseSource, [destinationToken]),
          widgetAppCode: 'widget-b',
          isEnabled: false,
          isRemoved: true,
        },
        [baseSource]: createListState(baseSource, []),
      },
    })

    expect(await store.get(rwaConsentTokenIdsAtom)).toEqual(new Set([getTokenId(destinationToken)]))
    expect((await store.get(rwaConsentTokenIdsAtom)).has(getTokenId(token(mainnet, BASE_RWA_ADDRESS)))).toBe(false)
  })
})
