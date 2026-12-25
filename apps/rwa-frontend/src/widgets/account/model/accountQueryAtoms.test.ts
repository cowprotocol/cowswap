import { createStore } from 'jotai'

import { QueryClient } from '@tanstack/react-query'

import { queryClientAtom } from 'jotai-tanstack-query'

import { openOrdersQueryAtomFamily, openOrdersTableMountAtom } from './accountQueryAtoms'
import { getBalancesQueryKey } from './balanceSnapshotAtoms'
import { applyOrderCancellations, orderCancellationsAtom, setOrderCancellationAtom } from './orderCancellations'
import { readStoredCancellations } from './storedCancellations'

import { isOrderClosed } from '../api/isOrderClosed'
import { getOpenOrders } from '../api/openOrders'
import { waitForCancellation } from '../api/waitForCancellation'
import { AAPLX_MAINNET, OWNER } from '../lib/fixtures'

import type { OpenOrder } from '../api/openOrders'

jest.mock('../api/openOrders', () => ({ getOpenOrders: jest.fn() }))
jest.mock('../api/isOrderClosed', () => ({ isOrderClosed: jest.fn() }))
jest.mock('../api/waitForCancellation', () => ({
  ...jest.requireActual('../api/waitForCancellation'),
  waitForCancellation: jest.fn(),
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
    ;(getOpenOrders as jest.Mock).mockResolvedValue([{ uid: 'limit', filledFraction: 0 }])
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

    expect(queryClient.getQueryState(balancesKey)?.isInvalidated).toBe(isRefreshed)

    unsubscribe()
    queryClient.clear()
  })

  it.each([
    ['every 3 seconds while an order is open', [{ uid: 'limit' }], false, 3_000],
    ['every 3 seconds while the empty table is shown', [], true, 3_000],
    ['every 15 seconds without open orders on other tabs', [], false, 15_000],
  ])('polls %s', async (label, orders, isTableShown, interval) => {
    jest.useFakeTimers()
    const getOpenOrdersMock = (getOpenOrders as jest.Mock).mockReset().mockResolvedValue(orders)
    const queryClient = new QueryClient()
    const store = createStore()
    store.set(queryClientAtom, queryClient)
    const unsubscribeTable = isTableShown ? store.sub(openOrdersTableMountAtom, () => undefined) : undefined
    const queryAtom = openOrdersQueryAtomFamily({ owner: OWNER, scope: `poll-${label}`, tokens: [AAPLX_MAINNET] })
    const unsubscribe = store.sub(queryAtom, () => undefined)
    await jest.advanceTimersByTimeAsync(100)
    const loadsCount = getOpenOrdersMock.mock.calls.length

    await jest.advanceTimersByTimeAsync(interval - 200)
    expect(getOpenOrdersMock).toHaveBeenCalledTimes(loadsCount)
    await jest.advanceTimersByTimeAsync(300)
    expect(getOpenOrdersMock).toHaveBeenCalledTimes(loadsCount + 1)

    unsubscribe()
    unsubscribeTable?.()
    queryClient.clear()
    jest.useRealTimers()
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
