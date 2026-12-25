import { createStore } from 'jotai'

import { QueryClient } from '@tanstack/react-query'

import { queryClientAtom } from 'jotai-tanstack-query'

import { getTwapPartRefreshInterval, twapPartQueryAtomFamily } from './twapPartQueryAtoms'

import type { TwapPartStatus } from '../lib/twapProgress'

import { programmaticOrderApi } from '@/shared/api'

jest.mock('@/shared/api', () => ({
  RWA_QUERY_KEY_ROOT: 'rwa',
  programmaticOrderApi: { getTwapPartOrders: jest.fn() },
}))

const getTwapPartOrdersMock = programmaticOrderApi.getTwapPartOrders as jest.Mock
const START = 1_800_000_000
const SCHEDULE = { startTime: START, interval: 600, partDuration: 600, partsCount: 3 }

describe('getTwapPartRefreshInterval', () => {
  const getInterval = (index: number, status: TwapPartStatus, now: number): number =>
    getTwapPartRefreshInterval({ ...SCHEDULE, loadedPart: { index, status } }, now * 1000)

  it.each([0, 1, 2])('is quick from the moment part %i is due until it is posted', (index) => {
    const partStart = START + index * 600

    expect(getInterval(index, 'scheduled', partStart + 1)).toBe(1_000)
    expect(getInterval(index, 'scheduled', partStart + 599)).toBe(1_000)
    expect(getInterval(index, 'open', partStart + 1)).toBe(15_000)
  })

  it('refreshes as soon as the next part is due', () => {
    expect(getInterval(0, 'finished', START + 100)).toBe(15_000)
    expect(getInterval(0, 'finished', START + 592)).toBe(8_000)
    expect(getInterval(0, 'open', START + 592)).toBe(8_000)
    expect(getInterval(0, 'finished', START + 599.5)).toBe(1_000)
  })

  it('stays regular once the last part is finished', () => {
    expect(getInterval(2, 'finished', START + 1_300)).toBe(15_000)
  })
})

describe('twapPartQueryAtomFamily', () => {
  const setup = (uid: string, secondsAgo: number): { read: () => unknown; stop: () => void } => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const store = createStore()
    const schedule = { ...SCHEDULE, startTime: Math.floor(Date.now() / 1000) - secondsAgo }
    const partAtom = twapPartQueryAtomFamily({ uid, chainId: 1, schedule })

    store.set(queryClientAtom, queryClient)

    const unsubscribe = store.sub(partAtom, () => undefined)

    return {
      read: () => store.get(partAtom).data,
      stop: () => {
        unsubscribe()
        queryClient.clear()
      },
    }
  }

  beforeEach(() => {
    jest.useFakeTimers()
    getTwapPartOrdersMock.mockReset()
  })

  afterEach(() => jest.useRealTimers())

  it.each([
    ['unconfirmed', 'scheduled'],
    ['open', 'open'],
    ['fulfilled', 'finished'],
    ['expired', 'finished'],
    ['cancelled', 'finished'],
  ])('loads the part whose interval is running when that part is %s', async (apiStatus, status) => {
    getTwapPartOrdersMock.mockResolvedValue({ items: [{ status: apiStatus }], totalCount: 3 })
    const { read, stop } = setup(`status-${apiStatus}`, 630)

    await jest.advanceTimersByTimeAsync(0)

    expect(getTwapPartOrdersMock).toHaveBeenCalledWith(
      { eventId: `status-${apiStatus}`, chainId: 1 },
      { direction: 'asc', offset: 1, limit: 1 },
    )
    expect(read()).toEqual({ index: 1, status })

    stop()
  })

  it('requests nothing before the first part starts', async () => {
    const { read, stop } = setup('not-started', -100)

    await jest.advanceTimersByTimeAsync(0)

    expect(read()).toBe(null)
    expect(getTwapPartOrdersMock).not.toHaveBeenCalled()

    stop()
  })

  it('keeps the last known part while requests fail and picks up the posted part after that', async () => {
    getTwapPartOrdersMock.mockResolvedValueOnce({ items: [{ status: 'unconfirmed' }], totalCount: 3 })
    const { read, stop } = setup('failing', 10)

    await jest.advanceTimersByTimeAsync(0)
    getTwapPartOrdersMock.mockRejectedValue(new Error('Rate limited'))
    await jest.advanceTimersByTimeAsync(5_000)

    expect(getTwapPartOrdersMock.mock.calls.length).toBeGreaterThan(1)
    expect(read()).toEqual({ index: 0, status: 'scheduled' })

    getTwapPartOrdersMock.mockResolvedValue({ items: [{ status: 'open' }], totalCount: 3 })
    await jest.advanceTimersByTimeAsync(1_100)

    expect(read()).toEqual({ index: 0, status: 'open' })

    stop()
  })
})
