import { createStore } from 'jotai'

import { QueryClient } from '@tanstack/react-query'

import { queryClientAtom } from 'jotai-tanstack-query'

import { getOpenOrdersRefreshInterval, openOrdersQueryAtomFamily } from './accountQueryAtoms'
import { orderCancellationsAtom, setOrderCancellationAtom } from './orderCancellations'
import { readStoredCancellations } from './storedCancellations'

import { isOrderClosed } from '../api/isOrderClosed'
import { getOpenOrders, type OpenOrder, refreshTwapParts } from '../api/openOrders'
import { waitForCancellation } from '../api/waitForCancellation'
import { AAPLX_MAINNET, OWNER } from '../lib/fixtures'

jest.mock('../api/openOrders', () => ({ getOpenOrders: jest.fn(), refreshTwapParts: jest.fn() }))
jest.mock('../api/isOrderClosed', () => ({ isOrderClosed: jest.fn() }))
jest.mock('../api/waitForCancellation', () => ({
  ...jest.requireActual('../api/waitForCancellation'),
  waitForCancellation: jest.fn(),
}))
jest.mock('../api/activity', () => ({ activityProvider: { getActivity: jest.fn() } }))

describe('getOpenOrdersRefreshInterval', () => {
  const START = 1_800_000_000
  const getInterval = (
    status: 'scheduled' | 'open' | 'finished',
    now: number,
    { isCancelling = false, loadedAt = now } = {},
  ): number =>
    getOpenOrdersRefreshInterval(
      [
        { uid: 'limit' },
        {
          uid: 'twap',
          isCancelling,
          twapSchedule: {
            startTime: START,
            interval: 600,
            partDuration: 600,
            partsCount: 2,
            loadedPart: { index: 0, status },
          },
        },
      ] as OpenOrder[],
      now * 1000,
      loadedAt * 1000,
    )

  it('is quick from the moment a part is due until the part is posted', () => {
    expect(getInterval('scheduled', START + 1)).toBe(1_000)
    expect(getInterval('scheduled', START + 599)).toBe(1_000)
    expect(getInterval('open', START + 1)).toBe(15_000)
  })

  it('refreshes as soon as the next part is due', () => {
    expect(getInterval('finished', START + 100)).toBe(15_000)
    expect(getInterval('finished', START + 592)).toBe(8_000)
    expect(getInterval('open', START + 592)).toBe(8_000)
    expect(getInterval('finished', START + 599.5)).toBe(1_000)
  })

  it('is not quick for a TWAP that is being cancelled', () => {
    expect(getInterval('scheduled', START + 1, { isCancelling: true })).toBe(15_000)
  })

  it('keeps the regular full refresh on time after the quick ones', () => {
    expect(getInterval('open', START + 10, { loadedAt: START })).toBe(5_000)
  })

  it('stays regular without TWAPs', () => {
    expect(getOpenOrdersRefreshInterval([], START * 1000, START * 1000)).toBe(15_000)
  })
})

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

  it('reloads only the due TWAP part between full refreshes, unless the orders are invalidated', async () => {
    const startTime = Math.floor(Date.now() / 1000) - 5
    const twap = {
      uid: 'twap',
      twapSchedule: {
        startTime,
        interval: 600,
        partDuration: 600,
        partsCount: 2,
        loadedPart: { index: 0, status: 'scheduled' },
      },
    }
    const getOpenOrdersMock = (getOpenOrders as jest.Mock).mockReset().mockResolvedValue([twap])
    const refreshMock = (refreshTwapParts as jest.Mock).mockResolvedValue([twap])
    const queryClient = new QueryClient()
    const store = createStore()

    store.set(queryClientAtom, queryClient)

    const unsubscribe = store.sub(
      openOrdersQueryAtomFamily({ owner: OWNER, scope: 'due-part-test', tokens: [AAPLX_MAINNET] }),
      () => undefined,
    )
    const { queryKey } = queryClient.getQueryCache().getAll()[0]

    await queryClient.refetchQueries({ queryKey }, { cancelRefetch: false })
    expect(getOpenOrdersMock).toHaveBeenCalledTimes(1)

    await queryClient.refetchQueries({ queryKey })
    expect(refreshMock).toHaveBeenCalledWith([twap], ['twap'])
    expect(getOpenOrdersMock).toHaveBeenCalledTimes(1)

    await queryClient.invalidateQueries({ queryKey })
    expect(refreshMock).toHaveBeenCalledTimes(1)
    expect(getOpenOrdersMock).toHaveBeenCalledTimes(2)

    unsubscribe()
    queryClient.clear()
  })

  it('retries a failed full refresh in full instead of reloading only the due TWAP part', async () => {
    const startTime = Math.floor(Date.now() / 1000) - 5
    const twap = {
      uid: 'twap',
      twapSchedule: {
        startTime,
        interval: 600,
        partDuration: 600,
        partsCount: 2,
        loadedPart: { index: 0, status: 'scheduled' },
      },
    }
    const getOpenOrdersMock = (getOpenOrders as jest.Mock).mockReset().mockResolvedValue([twap])
    const refreshMock = (refreshTwapParts as jest.Mock).mockReset()
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, retryDelay: 0 } } })
    const store = createStore()

    store.set(queryClientAtom, queryClient)

    const unsubscribe = store.sub(
      openOrdersQueryAtomFamily({ owner: OWNER, scope: 'failed-refresh-test', tokens: [AAPLX_MAINNET] }),
      () => undefined,
    )
    const { queryKey } = queryClient.getQueryCache().getAll()[0]

    await queryClient.refetchQueries({ queryKey }, { cancelRefetch: false })

    getOpenOrdersMock.mockRejectedValueOnce(new Error('Order book is down')).mockResolvedValue([])

    await queryClient.invalidateQueries({ queryKey })

    expect(getOpenOrdersMock).toHaveBeenCalledTimes(3)
    expect(refreshMock).not.toHaveBeenCalled()
    expect(queryClient.getQueryData(queryKey)).toEqual([])

    unsubscribe()
    queryClient.clear()
  })

  it('waits the regular interval after a failed refresh, even when a TWAP part is due', async () => {
    jest.useFakeTimers()
    const twap = {
      uid: 'twap',
      twapSchedule: {
        startTime: Math.floor(Date.now() / 1000) - 5,
        interval: 600,
        partDuration: 600,
        partsCount: 2,
        loadedPart: { index: 0, status: 'scheduled' },
      },
    }
    const getOpenOrdersMock = (getOpenOrders as jest.Mock).mockReset().mockResolvedValue([twap])
    const refreshMock = (refreshTwapParts as jest.Mock).mockReset().mockResolvedValue([twap])
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, retryDelay: 0 } } })
    const store = createStore()

    store.set(queryClientAtom, queryClient)

    const unsubscribe = store.sub(
      openOrdersQueryAtomFamily({ owner: OWNER, scope: 'outage-test', tokens: [AAPLX_MAINNET] }),
      () => undefined,
    )
    const { queryKey } = queryClient.getQueryCache().getAll()[0]

    await jest.advanceTimersByTimeAsync(3_100)
    expect(refreshMock).toHaveBeenCalledTimes(3)

    getOpenOrdersMock.mockReset().mockRejectedValue(new Error('Order book is down'))
    refreshMock.mockClear()
    void queryClient.invalidateQueries({ queryKey })
    await jest.advanceTimersByTimeAsync(14_000)

    expect(getOpenOrdersMock).toHaveBeenCalledTimes(2)
    expect(refreshMock).not.toHaveBeenCalled()

    await jest.advanceTimersByTimeAsync(2_000)

    expect(getOpenOrdersMock).toHaveBeenCalledTimes(4)

    unsubscribe()
    queryClient.clear()
    jest.useRealTimers()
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
    expect(waitMock).toHaveBeenCalledTimes(isClosed ? 0 : 1)

    unsubscribe()
  })
})
