import { createStore } from 'jotai'

import { QueryClient } from '@tanstack/react-query'

import { queryClientAtom } from 'jotai-tanstack-query'

import { openOrdersQueryAtomFamily } from './accountQueryAtoms'
import { getBalancesQueryKey } from './balanceSnapshotAtoms'
import { applyOrderCancellations, orderCancellationsAtom, setOrderCancellationAtom } from './orderCancellations'
import { readStoredCancellations } from './storedCancellations'

import { isOrderClosed } from '../api/isOrderClosed'
import { getChainOpenOrders, getOpenOrders } from '../api/openOrders'
import { waitForCancellation } from '../api/waitForCancellation'
import { AAPLX_ARBITRUM, AAPLX_MAINNET, OWNER } from '../lib/fixtures'

import type { OpenOrder } from '../api/openOrders'

jest.mock('../api/openOrders', () => ({ getChainOpenOrders: jest.fn(), getOpenOrders: jest.fn() }))
jest.mock('../api/isOrderClosed', () => ({ isOrderClosed: jest.fn() }))
jest.mock('../api/waitForCancellation', () => ({
  ...jest.requireActual('../api/waitForCancellation'),
  waitForCancellation: jest.fn(),
}))
jest.mock('@/shared/api', () => ({
  ...jest.requireActual('@/shared/api'),
  orderBookApi: { getOrder: jest.fn().mockRejectedValue(new Error('failed')) },
}))
jest.mock('../api/activity', () => ({ activityProvider: { getActivity: jest.fn() } }))

describe('openOrdersQueryAtomFamily', () => {
  it('shows an order as cancelling until the API drops it', async () => {
    ;(getOpenOrders as jest.Mock).mockResolvedValue([{ uid: 'limit' }, { uid: 'pending' }])

    const queryClient = new QueryClient()
    const store = createStore()

    store.set(queryClientAtom, queryClient)

    const queryAtom = openOrdersQueryAtomFamily({ owner: OWNER, scope: 'cancel-test', tokens: [AAPLX_MAINNET] })
    const unsubscribe = store.sub(queryAtom, () => undefined)

    const { queryKey } = queryClient.getQueryCache().getAll()[0]

    await queryClient.fetchQuery({ queryKey })
    store.set(setOrderCancellationAtom, 'pending', {
      status: 'pending',
      type: 'hard',
      chainId: 1,
      txHash: '0x01',
      owner: OWNER,
      sentAt: Date.now(),
    })

    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(store.get(queryAtom).data?.map(({ uid }) => uid)).toEqual(['limit', 'pending'])
    expect(store.get(queryAtom).data?.map(({ isCancelling }) => !!isCancelling)).toEqual([false, true])
    ;(getOpenOrders as jest.Mock).mockResolvedValue([{ uid: 'limit' }])
    await queryClient.refetchQueries({ queryKey })
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(store.get(queryAtom).data?.map(({ uid }) => uid)).toEqual(['limit'])

    unsubscribe()
    queryClient.clear()
  })

  it.each([
    ['refreshes', 'an order is closed', [], true],
    ['refreshes', 'an order is partially filled', [{ uid: 'limit', filledFraction: 0.5 }], true],
    [
      'does not refresh',
      'an order is added',
      [
        { uid: 'new', filledFraction: 0 },
        { uid: 'limit', filledFraction: 0 },
      ],
      false,
    ],
  ])('%s balances after %s', async (_result, change, latest, isRefreshed) => {
    ;(getOpenOrders as jest.Mock).mockResolvedValue([{ uid: 'limit', chainId: 1, filledFraction: 0 }])
    const queryClient = new QueryClient()
    const store = createStore()
    store.set(queryClientAtom, queryClient)
    const balancesKey = [...getBalancesQueryKey(OWNER), 1]
    queryClient.setQueryData(balancesKey, {})
    const queryAtom = openOrdersQueryAtomFamily({ owner: OWNER, scope: `refresh-${change}`, tokens: [AAPLX_MAINNET] })
    const unsubscribe = store.sub(queryAtom, () => undefined)
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(queryClient.getQueryState(balancesKey)?.isInvalidated).toBe(false)
    ;(getOpenOrders as jest.Mock).mockResolvedValue(latest)
    await store.get(queryAtom).refetch()
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(queryClient.getQueryState(balancesKey)?.isInvalidated).toBe(isRefreshed)

    unsubscribe()
    queryClient.clear()
  })

  describe('polling', () => {
    const LIMIT = { uid: 'limit', chainId: 1, creationDate: '2026-12-01', filledFraction: 0 }
    const OTHER_CHAIN = { ...LIMIT, uid: 'other-chain', chainId: 42161, creationDate: '2026-11-01' }
    const getOpenOrdersMock = getOpenOrders as jest.Mock
    const getChainOpenOrdersMock = getChainOpenOrders as jest.Mock
    let queryClient: QueryClient
    let unsubscribe: () => void

    function openPage(scope: string, orders: object[]): () => string[] | undefined {
      getOpenOrdersMock.mockReset().mockResolvedValue(orders)
      getChainOpenOrdersMock
        .mockReset()
        .mockImplementation(async (chainId, _query, getKnownOrders) =>
          getKnownOrders().filter((order: OpenOrder) => order.chainId === chainId),
        )
      queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
      const store = createStore()
      store.set(queryClientAtom, queryClient)
      const queryAtom = openOrdersQueryAtomFamily({ owner: OWNER, scope, tokens: [AAPLX_MAINNET, AAPLX_ARBITRUM] })
      unsubscribe = store.sub(queryAtom, () => undefined)

      return () => store.get(queryAtom).data?.map(({ uid }) => uid)
    }

    beforeEach(() => jest.useFakeTimers())
    afterEach(() => {
      unsubscribe()
      queryClient.clear()
      jest.useRealTimers()
    })

    it('refreshes the chains with open orders every 2 seconds and every chain every 15 seconds', async () => {
      openPage('poll-open', [LIMIT])
      await jest.advanceTimersByTimeAsync(100)
      const loadsCount = getOpenOrdersMock.mock.calls.length

      await jest.advanceTimersByTimeAsync(14_000)
      expect(getChainOpenOrdersMock.mock.calls.length).toBeGreaterThanOrEqual(6)
      expect(getOpenOrdersMock).toHaveBeenCalledTimes(loadsCount)

      await jest.advanceTimersByTimeAsync(1_100)
      expect(getOpenOrdersMock).toHaveBeenCalledTimes(loadsCount + 1)
    })

    it('only loads every chain without open orders', async () => {
      openPage('poll-empty', [])
      await jest.advanceTimersByTimeAsync(10_000)

      expect(getChainOpenOrdersMock).not.toHaveBeenCalled()
    })

    it('removes an order that is closed between the full loads', async () => {
      const getUids = openPage('poll-closed', [LIMIT])
      await jest.advanceTimersByTimeAsync(100)
      getChainOpenOrdersMock.mockResolvedValue([])
      await jest.advanceTimersByTimeAsync(2_100)

      expect(getUids()).toEqual([])
    })

    it('drops a refresh that is older than an update of the orders', async () => {
      const getUids = openPage('poll-race', [LIMIT, { ...LIMIT, uid: 'filled' }])
      await jest.advanceTimersByTimeAsync(100)
      let resolveRefresh: (orders: object[]) => void = () => undefined
      getChainOpenOrdersMock.mockReturnValue(new Promise((resolve) => (resolveRefresh = resolve)))
      await jest.advanceTimersByTimeAsync(2_000)

      queryClient.setQueriesData({ queryKey: ['rwa', 'open-orders'] }, [LIMIT])
      resolveRefresh([
        { ...LIMIT, filledFraction: 0.5 },
        { ...LIMIT, uid: 'filled' },
      ])
      await jest.advanceTimersByTimeAsync(100)

      expect(getUids()).toEqual(['limit'])
    })

    it('refreshes a chain while the full load and another chain do not finish', async () => {
      const getUids = openPage('poll-stuck', [LIMIT, OTHER_CHAIN])
      await jest.advanceTimersByTimeAsync(100)
      let resolveLoad: (orders: object[]) => void = () => undefined
      getOpenOrdersMock.mockReturnValue(new Promise((resolve) => (resolveLoad = resolve)))
      getChainOpenOrdersMock.mockImplementation(async (chainId) =>
        chainId === 1 ? [LIMIT] : new Promise(() => undefined),
      )
      await jest.advanceTimersByTimeAsync(16_000)

      getChainOpenOrdersMock.mockResolvedValue([{ ...LIMIT, uid: 'new', creationDate: '2026-12-02' }, LIMIT])
      await jest.advanceTimersByTimeAsync(2_100)
      expect(getUids()).toEqual(['new', 'limit', 'other-chain'])

      resolveLoad([LIMIT])
      await jest.advanceTimersByTimeAsync(100)
      expect(getUids()).toEqual(['new', 'limit'])
    })

    it('keeps the orders of a chain whose refresh fails', async () => {
      const getUids = openPage('poll-chain-failed', [LIMIT])
      await jest.advanceTimersByTimeAsync(100)
      getChainOpenOrdersMock.mockRejectedValue(new Error('failed'))
      await jest.advanceTimersByTimeAsync(5_000)

      expect(getUids()).toEqual(['limit'])
    })

    it('keeps the known orders after the full load fails', async () => {
      const getUids = openPage('poll-failed', [LIMIT])
      await jest.advanceTimersByTimeAsync(100)
      getOpenOrdersMock.mockRejectedValue(new Error('failed'))
      await jest.advanceTimersByTimeAsync(40_000)

      expect(getUids()).toEqual(['limit'])
    })
  })
})

describe('applyOrderCancellations', () => {
  const pending = {
    status: 'pending',
    type: 'hard',
    chainId: 1,
    txHash: '0x01',
    owner: OWNER,
    sentAt: 0,
  } as const
  const twap = { uid: 'twap', type: 'twap' } as OpenOrder
  const limit = { uid: 'limit', type: 'limit' } as OpenOrder

  it('drops a TWAP once its cancellation is mined and keeps other orders cancelling', () => {
    const mined = { ...pending, isMined: true }

    expect(applyOrderCancellations([twap, limit], { twap: pending, limit: pending })).toEqual([
      { ...twap, isCancelling: true },
      { ...limit, isCancelling: true },
    ])
    expect(applyOrderCancellations([twap, limit], { twap: mined, limit: mined })).toEqual([
      { ...limit, isCancelling: true },
    ])
  })
})

describe('orderCancellationsAtom', () => {
  const TX_HASH = `0x${'ab'.repeat(32)}` as const
  const SENT = { chainId: 1, txHash: TX_HASH, owner: OWNER, sentAt: Date.now() }
  const waitMock = waitForCancellation as jest.Mock

  afterEach(() => localStorage.clear())

  it('resumes an on-chain cancellation after a page reload and reports it when it reverts', async () => {
    let settle: (result: string) => void = () => undefined
    waitMock.mockReturnValue(new Promise((resolve) => (settle = resolve)))
    createStore().set(setOrderCancellationAtom, 'limit', {
      status: 'pending',
      type: 'hard',
      ...SENT,
    })

    const store = createStore()
    const unsubscribe = store.sub(orderCancellationsAtom, () => undefined)

    expect(store.get(orderCancellationsAtom).limit).toEqual({
      status: 'pending',
      type: 'hard',
      ...SENT,
    })

    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(waitMock).toHaveBeenCalledWith(SENT)

    settle('reverted')
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(store.get(orderCancellationsAtom).limit).toMatchObject({ status: 'failed' })
    expect(readStoredCancellations()).toEqual({})

    unsubscribe()
  })

  it('stays stored after it is mined, so a reload does not show the order as open again', async () => {
    ;(isOrderClosed as jest.Mock).mockResolvedValue(false)
    waitMock.mockReset().mockResolvedValue('mined')
    createStore().set(setOrderCancellationAtom, 'twap', { ...SENT, status: 'pending', type: 'hard' })

    const store = createStore()
    const unsubscribe = store.sub(orderCancellationsAtom, () => undefined)
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(store.get(orderCancellationsAtom).twap).toMatchObject({ status: 'pending', isMined: true })
    expect(readStoredCancellations()).toEqual({ twap: SENT })

    unsubscribe()
  })

  it('keeps the stored cancellation of another tab when an earlier attempt ends', () => {
    const OTHER_TX_HASH = `0x${'cd'.repeat(32)}` as const
    const pending = { ...SENT, status: 'pending', type: 'hard' } as const
    const firstTab = createStore()
    const secondTab = createStore()

    firstTab.set(setOrderCancellationAtom, 'limit', pending)
    secondTab.set(setOrderCancellationAtom, 'limit', { ...pending, txHash: OTHER_TX_HASH })
    firstTab.set(setOrderCancellationAtom, 'limit', { status: 'failed', type: 'hard', error: 'Reverted' })

    expect(readStoredCancellations().limit.txHash).toBe(OTHER_TX_HASH)

    secondTab.set(setOrderCancellationAtom, 'limit', null)

    expect(readStoredCancellations()).toEqual({})
  })

  it('checks the transaction even while the order status is still loading', async () => {
    ;(isOrderClosed as jest.Mock).mockReturnValue(new Promise(() => undefined))
    waitMock.mockReset().mockResolvedValue('reverted')
    createStore().set(setOrderCancellationAtom, 'limit', { ...SENT, status: 'pending', type: 'hard' })

    const store = createStore()
    const unsubscribe = store.sub(orderCancellationsAtom, () => undefined)
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(store.get(orderCancellationsAtom).limit).toMatchObject({ status: 'failed' })

    unsubscribe()
  })

  it.each([
    ['keeps the stored cancellation of an open order, however old it is', false, ['limit']],
    ['forgets the stored cancellation of a closed order', true, []],
  ])('%s', async (_label, isClosed, storedUids) => {
    ;(isOrderClosed as jest.Mock).mockResolvedValue(isClosed)
    waitMock.mockReset().mockReturnValue(new Promise(() => undefined))
    createStore().set(setOrderCancellationAtom, 'limit', { ...SENT, status: 'pending', type: 'hard', sentAt: 0 })

    const store = createStore()
    const unsubscribe = store.sub(orderCancellationsAtom, () => undefined)
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(store.get(orderCancellationsAtom).limit).toMatchObject({ status: 'pending' })
    expect(isOrderClosed).toHaveBeenCalledWith('limit', 1)
    expect(Object.keys(readStoredCancellations())).toEqual(storedUids)

    unsubscribe()
  })
})
