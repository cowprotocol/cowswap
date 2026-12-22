import { createStore } from 'jotai'

import { QueryClient } from '@tanstack/react-query'

import { queryClientAtom } from 'jotai-tanstack-query'

import { getOpenOrdersRefreshInterval, openOrdersQueryAtomFamily } from './accountQueryAtoms'
import { setOrderCancellationAtom } from './orderCancellations'

import { getOpenOrders, type OpenOrder } from '../api/openOrders'
import { AAPLX_MAINNET, OWNER } from '../lib/fixtures'

jest.mock('../api/openOrders', () => ({ getOpenOrders: jest.fn() }))
jest.mock('../api/activity', () => ({ activityProvider: { getActivity: jest.fn() } }))

describe('getOpenOrdersRefreshInterval', () => {
  const START = 1_800_000_000
  const getInterval = (status: 'scheduled' | 'open' | 'finished', now: number): number =>
    getOpenOrdersRefreshInterval(
      [
        { uid: 'limit' },
        {
          uid: 'twap',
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

  it('stays regular without TWAPs', () => {
    expect(getOpenOrdersRefreshInterval([], START * 1000)).toBe(15_000)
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
    store.set(setOrderCancellationAtom, 'pending', { status: 'pending', type: 'hard', txHash: '0x01' })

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
})
