import { localForageJotai } from '@cowprotocol/core'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { ComposableCoWAbi } from '@cowprotocol/cowswap-abis'

import { fetchCachedTwapOrdersFromSafe } from './fetchCachedTwapOrdersFromSafe'
import { fetchTwapOrdersFromSafe } from './fetchTwapOrdersFromSafe'

import { TwapOrdersSafeData } from '../types'

jest.mock('./fetchTwapOrdersFromSafe', () => ({
  ...jest.requireActual('./fetchTwapOrdersFromSafe'),
  fetchTwapOrdersFromSafe: jest.fn(),
}))

const SAFE = '0x1111111111111111111111111111111111111111'
const CONTRACT = { address: SAFE, abi: ComposableCoWAbi, chainId: SupportedChainId.MAINNET } as const

const CACHED_ORDER = getExecutedOrder('0xcached', '2026-12-19T00:00:00Z')
const NEW_ORDER = getExecutedOrder('0xnew', '2026-12-20T00:00:00Z')

const fetchTwapOrdersFromSafeMock = jest.mocked(fetchTwapOrdersFromSafe)

function getExecutedOrder(safeTxHash: string, submissionDate: string): TwapOrdersSafeData {
  return {
    conditionalOrderParams: { handler: SAFE, salt: '0x', staticInput: '0x' },
    safeTxParams: {
      isExecuted: true,
      submissionDate,
      executionDate: submissionDate,
      confirmationsRequired: 1,
      confirmations: 1,
      safeTxHash,
      nonce: '1',
    },
  }
}

describe('fetchCachedTwapOrdersFromSafe', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('adds new orders from an incomplete scan to the cached ones without updating the cache', async () => {
    const cache = {
      [`${SupportedChainId.MAINNET}:${SAFE}`]: {
        newestSubmissionDate: CACHED_ORDER.safeTxParams.submissionDate,
        orders: [CACHED_ORDER],
      },
    }
    jest.spyOn(localForageJotai, 'keys').mockResolvedValue([])
    jest.spyOn(localForageJotai, 'getItem').mockResolvedValue(cache)
    const setItem = jest.spyOn(localForageJotai, 'setItem')
    fetchTwapOrdersFromSafeMock.mockResolvedValue({ orders: [NEW_ORDER], complete: false })
    const setData = jest.fn()

    const orders = await fetchCachedTwapOrdersFromSafe(SupportedChainId.MAINNET, SAFE, CONTRACT, setData)

    expect(orders).toEqual([CACHED_ORDER, NEW_ORDER])
    expect(setData).toHaveBeenLastCalledWith([CACHED_ORDER, NEW_ORDER])
    expect(setItem).not.toHaveBeenCalled()
  })
})
