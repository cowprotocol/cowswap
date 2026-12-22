import { createStore } from 'jotai'

import { QueryClient } from '@tanstack/react-query'

import { queryClientAtom } from 'jotai-tanstack-query'

import { getOpenOrdersRefreshInterval, openOrdersQueryAtomFamily } from './accountQueryAtoms'
import { orderCancellationsAtom, setOrderCancellationAtom } from './orderCancellations'
import { readStoredCancellations, writeStoredCancellation } from './storedCancellations'

import { getOpenOrders, type OpenOrder, refreshTwapParts } from '../api/openOrders'
import { waitForSentCancellation } from '../api/waitForCancellation'
import { AAPLX_MAINNET, OWNER } from '../lib/fixtures'

jest.mock('../api/openOrders', () => ({ getOpenOrders: jest.fn(), refreshTwapParts: jest.fn() }))
jest.mock('../api/waitForCancellation', () => ({
  ...jest.requireActual('../api/waitForCancellation'),
  waitForSentCancellation: jest.fn(),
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

  it('is quick for 2 minutes after a part is due, until the part is posted', () => {
    expect(getInterval('scheduled', START + 1)).toBe(2_000)
    expect(getInterval('scheduled', START + 119)).toBe(2_000)
    expect(getInterval('scheduled', START + 120)).toBe(15_000)
    expect(getInterval('open', START + 1)).toBe(15_000)
  })

  it('refreshes as soon as the next part is due', () => {
    expect(getInterval('finished', START + 100)).toBe(15_000)
    expect(getInterval('finished', START + 592)).toBe(8_000)
    expect(getInterval('open', START + 592)).toBe(8_000)
    expect(getInterval('finished', START + 599.5)).toBe(2_000)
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
    store.set(setOrderCancellationAtom, 'pending', { status: 'pending', type: 'hard', chainId: 1, txHash: '0x01' })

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
})

describe('orderCancellationsAtom', () => {
  const TX_HASH = `0x${'ab'.repeat(32)}`
  const waitMock = waitForSentCancellation as jest.Mock

  afterEach(() => localStorage.clear())

  it('resumes an on-chain cancellation after a page reload and reports it when it reverts', async () => {
    let settle: (result: string) => void = () => undefined
    waitMock.mockReturnValue(new Promise((resolve) => (settle = resolve)))
    createStore().set(setOrderCancellationAtom, 'limit', {
      status: 'pending',
      type: 'hard',
      chainId: 1,
      txHash: TX_HASH,
    })

    const store = createStore()
    const unsubscribe = store.sub(orderCancellationsAtom, () => undefined)

    expect(store.get(orderCancellationsAtom).limit).toEqual({
      status: 'pending',
      type: 'hard',
      chainId: 1,
      txHash: TX_HASH,
    })

    settle('reverted')
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(store.get(orderCancellationsAtom).limit).toMatchObject({ status: 'failed' })
    expect(readStoredCancellations(Date.now())).toEqual({})

    unsubscribe()
  })

  it('forgets a stored cancellation after an hour', () => {
    writeStoredCancellation('limit', { chainId: 1, txHash: TX_HASH, storedAt: Date.now() })

    expect(Object.keys(readStoredCancellations(Date.now()))).toEqual(['limit'])
    expect(readStoredCancellations(Date.now() + 60 * 60 * 1000)).toEqual({})
  })
})
