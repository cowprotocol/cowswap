import { createStore, Provider } from 'jotai'
import type { ReactNode } from 'react'

import { QueryClient } from '@tanstack/react-query'
import { useConnection } from 'wagmi'

import { getAddressKey } from '@cowprotocol/cow-sdk'
import { type CowWidgetEventListeners, CowWidgetEvents } from '@cowprotocol/events'

import { renderHook } from '@testing-library/react'
import { queryClientAtom } from 'jotai-tanstack-query'

import { assetAccountTabAtomFamily } from './assetAccountTabAtom'
import { useWidgetOrderEventListeners } from './useWidgetOrderEventListeners'

import type { RwaTokenSummary } from '@/entities/asset'

import { RWA_QUERY_KEY_ROOT } from '@/shared/api'
import { awaitedActivityOrderAtom, awaitedOpenOrderAtom, filledOrdersAtom } from '@/widgets/account'

jest.mock('@/features/connect-wallet', () => ({ ConnectButton: () => null }))
jest.mock('@/shared/api', () => ({
  ...jest.requireActual('@/shared/api'),
  orderBookApi: { getTrades: jest.fn().mockResolvedValue([{ blockNumber: 1, buyAmount: '5' }]) },
  readTokenBalances: jest.fn().mockResolvedValue({}),
  readTokensMetadata: jest.fn().mockResolvedValue({}),
}))
jest.mock('wagmi', () => ({ useConnection: jest.fn() }))

const TICKER = 'XAU'
const ORDER_UID = '0xorder'
const OWNER = '0x00000000000000000000000000000000000000aA'
const XAUT = { chainId: 1, address: '0x68749665FF8D2d112Fa859AA293F07A622782F38' } as RwaTokenSummary
const USDC = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'
const ASSET = { ticker: TICKER, tokens: [XAUT] }

interface RenderedListeners {
  store: ReturnType<typeof createStore>
  invalidateQueries: jest.SpyInstance
  emit(event: CowWidgetEvents, payload: object): void
}

function getRows(store: ReturnType<typeof createStore>, list: string, scope = [TICKER]): unknown {
  return store.get(queryClientAtom).getQueryData([RWA_QUERY_KEY_ROOT, list, getAddressKey(OWNER), ...scope])
}

function outcome(uid: string, buyToken = XAUT.address): object {
  return {
    chainId: 1,
    order: { uid, sellToken: USDC, buyToken, executedSellAmount: '10', executedBuyAmount: '5' },
  }
}

function posted(overrides: object = {}): object {
  return {
    chainId: 1,
    orderUid: ORDER_UID,
    orderType: 'LIMIT',
    inputToken: { address: USDC, symbol: 'USDC', decimals: 6 },
    outputToken: { address: XAUT.address },
    inputAmount: 10n,
    outputAmount: 5n,
    ...overrides,
  }
}

function renderListeners(address: string | null = OWNER): RenderedListeners {
  jest.mocked(useConnection).mockReturnValue({ address: address ?? undefined } as ReturnType<typeof useConnection>)
  const store = createStore()
  const queryClient = new QueryClient()
  const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries').mockResolvedValue(undefined)
  store.set(queryClientAtom, queryClient)
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
  const { result } = renderHook(() => useWidgetOrderEventListeners(ASSET), { wrapper })
  const listeners: CowWidgetEventListeners = result.current

  return {
    store,
    invalidateQueries,
    emit: (event, payload) => {
      const listener = listeners.find((item) => item.event === event)

      if (!listener) throw new Error(`No listener for ${event}`)

      const handler = listener.handler as unknown as (payload: object) => void
      handler(payload)
    },
  }
}

describe('useWidgetOrderEventListeners', () => {
  it.each(['SWAP', 'LIMIT', 'TWAP'])('opens the Open orders tab after a %s order is posted', (orderType) => {
    const { store, invalidateQueries, emit } = renderListeners()
    store.set(assetAccountTabAtomFamily(TICKER), 'activity')

    emit(CowWidgetEvents.ON_POSTED_ORDER, posted({ orderType }))

    expect(store.get(assetAccountTabAtomFamily(TICKER))).toBe('orders')
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders'] })
  })

  it('keeps a filled order in the open orders until the order book closes it, and refreshes them at once', () => {
    const { store, invalidateQueries, emit } = renderListeners()
    const queryKey = [RWA_QUERY_KEY_ROOT, 'open-orders', OWNER, TICKER]
    store.get(queryClientAtom).setQueryData(queryKey, [{ uid: ORDER_UID }, { uid: 'other' }])

    emit(CowWidgetEvents.ON_FULFILLED_ORDER, outcome(ORDER_UID))

    expect(store.get(queryClientAtom).getQueryData(queryKey)).toEqual([{ uid: ORDER_UID }, { uid: 'other' }])
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [RWA_QUERY_KEY_ROOT, 'known-open-orders-refresh'] })
  })

  it('lists a posted order at once', () => {
    const { store, emit } = renderListeners()

    emit(CowWidgetEvents.ON_POSTED_ORDER, posted())

    expect(getRows(store, 'open-orders')).toMatchObject([
      { uid: ORDER_UID, assetAmount: '5', counterAmount: '10', counterToken: { symbol: 'USDC' } },
    ])
  })

  it.each([{ orderType: 'TWAP' }, { isEthFlow: true }, { isCrossChain: true }, { isSafeWallet: true }])(
    'does not list a posted order with %s before the order book does',
    (overrides) => {
      const { store, emit } = renderListeners()

      emit(CowWidgetEvents.ON_POSTED_ORDER, posted(overrides))

      expect(getRows(store, 'open-orders')).toBeUndefined()
    },
  )

  it('adds a filled order to the activity at once', () => {
    const { store, emit } = renderListeners()
    emit(CowWidgetEvents.ON_POSTED_ORDER, posted())

    emit(CowWidgetEvents.ON_FULFILLED_ORDER, outcome(ORDER_UID))

    expect(getRows(store, 'filled-activity', [])).toMatchObject([
      { orderUid: ORDER_UID, assetAmount: '5', counterAmount: '10', counterToken: { symbol: 'USDC' } },
    ])
  })

  it('keeps the tab after a Safe posts an order', () => {
    const { store, invalidateQueries, emit } = renderListeners()
    store.set(assetAccountTabAtomFamily(TICKER), 'activity')

    emit(CowWidgetEvents.ON_POSTED_ORDER, posted({ isSafeWallet: true }))

    expect(store.get(assetAccountTabAtomFamily(TICKER))).toBe('activity')
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders'] })
  })

  it('awaits the posted order in the open orders of the wallet and asset', () => {
    const { store, emit } = renderListeners()

    emit(CowWidgetEvents.ON_POSTED_ORDER, posted())

    expect(store.get(awaitedOpenOrderAtom)).toEqual({
      id: ORDER_UID,
      owner: OWNER,
      scope: TICKER,
      until: expect.any(Number),
    })
  })

  it('awaits a posted cross-chain order that sells the asset, but not one that buys it', () => {
    const { store, emit } = renderListeners()
    const usdc = { address: USDC, symbol: 'USDC', decimals: 6 }

    emit(CowWidgetEvents.ON_POSTED_ORDER, posted({ isCrossChain: true }))
    expect(store.get(awaitedOpenOrderAtom)).toBeNull()

    emit(CowWidgetEvents.ON_POSTED_ORDER, posted({ isCrossChain: true, inputToken: XAUT, outputToken: usdc }))
    expect(store.get(awaitedOpenOrderAtom)).toMatchObject({ id: ORDER_UID })
  })

  it('awaits the filled order in the activity of the wallet and asset', () => {
    const { store, emit } = renderListeners()

    emit(CowWidgetEvents.ON_FULFILLED_ORDER, outcome(ORDER_UID))

    expect(store.get(awaitedActivityOrderAtom)).toEqual({
      id: ORDER_UID,
      owner: OWNER,
      scope: TICKER,
      until: expect.any(Number),
    })
  })

  it('reads the balances again after a fill of the asset', () => {
    const { store, emit } = renderListeners()

    emit(CowWidgetEvents.ON_FULFILLED_ORDER, outcome(ORDER_UID))

    expect(store.get(filledOrdersAtom)).toEqual([{ owner: OWNER, uid: ORDER_UID, chainId: 1, executedBuyAmount: '5' }])
  })

  it.each([
    ['another asset', outcome(ORDER_UID, '0x00000000000000000000000000000000000000cC')],
    ['a bridged buy', { chainId: 8453, order: { uid: ORDER_UID, sellToken: USDC, buyToken: USDC } }],
  ])('does not await activity or read balances for a fill of %s', (_, payload) => {
    const { store, emit } = renderListeners()

    emit(CowWidgetEvents.ON_FULFILLED_ORDER, payload)

    expect(store.get(awaitedActivityOrderAtom)).toBeNull()
    expect(store.get(filledOrdersAtom)).toEqual([])
  })

  it.each([CowWidgetEvents.ON_CANCELLED_ORDER, CowWidgetEvents.ON_EXPIRED_ORDER])(
    'does not await activity for %s',
    (event) => {
      const { store, emit } = renderListeners()

      emit(event, outcome(ORDER_UID))

      expect(store.get(awaitedActivityOrderAtom)).toBeNull()
    },
  )

  it('awaits nothing without a connected wallet', () => {
    const { store, emit } = renderListeners(null)

    emit(CowWidgetEvents.ON_POSTED_ORDER, posted())
    emit(CowWidgetEvents.ON_FULFILLED_ORDER, outcome(ORDER_UID))

    expect(store.get(awaitedOpenOrderAtom)).toBeNull()
    expect(store.get(awaitedActivityOrderAtom)).toBeNull()
  })

  it.each([
    CowWidgetEvents.ON_FULFILLED_ORDER,
    CowWidgetEvents.ON_CANCELLED_ORDER,
    CowWidgetEvents.ON_EXPIRED_ORDER,
    CowWidgetEvents.ON_PRESIGNED_ORDER,
  ])('refreshes the open orders and activity on %s, keeping the tab', (event) => {
    const { store, invalidateQueries, emit } = renderListeners()
    store.set(assetAccountTabAtomFamily(TICKER), 'activity')

    emit(event, outcome('other'))

    expect(store.get(assetAccountTabAtomFamily(TICKER))).toBe('activity')
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders'] })
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [RWA_QUERY_KEY_ROOT, 'activity'] })
  })

  it.each([CowWidgetEvents.ON_FULFILLED_ORDER, CowWidgetEvents.ON_CANCELLED_ORDER, CowWidgetEvents.ON_EXPIRED_ORDER])(
    'stops awaiting the posted order on %s',
    (event) => {
      const { store, emit } = renderListeners()
      emit(CowWidgetEvents.ON_POSTED_ORDER, posted())

      emit(event, outcome('other'))
      expect(store.get(awaitedOpenOrderAtom)).not.toBeNull()

      emit(event, outcome(ORDER_UID))
      expect(store.get(awaitedOpenOrderAtom)).toBeNull()
    },
  )
})
