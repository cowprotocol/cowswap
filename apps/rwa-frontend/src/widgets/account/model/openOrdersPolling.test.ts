import { createStore } from 'jotai'

import { QueryClient } from '@tanstack/react-query'

import { type EnrichedOrder, OrderKind, OrderStatus, SigningScheme } from '@cowprotocol/cow-sdk'

import { queryClientAtom } from 'jotai-tanstack-query'

import { openOrdersQueryAtomFamily } from './accountQueryAtoms'

import { AAPLX_ARBITRUM, AAPLX_MAINNET, OWNER, USDC } from '../lib/fixtures'

import { orderBookApi, programmaticOrderApi } from '@/shared/api'

jest.mock('@/shared/api', () => ({
  ...jest.requireActual('@/shared/api'),
  orderBookApi: { getOrders: jest.fn() },
  programmaticOrderApi: { getTwapOrders: jest.fn() },
  readTokensMetadata: jest.fn().mockResolvedValue({}),
}))

const getOrdersMock = orderBookApi.getOrders as jest.Mock
const getTwapOrdersMock = programmaticOrderApi.getTwapOrders as jest.Mock

const LIMIT_CREATED_AT = 1_790_000_000
const LIMIT = {
  uid: 'limit',
  status: OrderStatus.OPEN,
  kind: OrderKind.BUY,
  sellToken: USDC,
  sellAmount: '230000000',
  buyToken: AAPLX_MAINNET.address,
  buyAmount: '1000000',
  executedBuyAmount: '0',
  executedSellAmountBeforeFees: '0',
  validTo: LIMIT_CREATED_AT + 1_000_000,
  creationDate: new Date(LIMIT_CREATED_AT * 1000).toISOString(),
  signingScheme: SigningScheme.EIP712,
} as unknown as EnrichedOrder
const NEWER_TWAP = {
  eventId: 'twap',
  hash: `0x${'aa'.repeat(32)}`,
  owner: OWNER,
  resolvedOwner: OWNER,
  status: 'open',
  createdAt: LIMIT_CREATED_AT + 100,
  schedule: {
    sellToken: USDC,
    buyToken: AAPLX_MAINNET.address,
    partSellAmount: 1_500_000n,
    minPartLimit: 9_000_000_000_000_000n,
    numberOfParts: 2,
    effectiveStartTime: LIMIT_CREATED_AT,
    timeBetweenParts: 600,
  },
  executedAmounts: { executedSellAmount: 0n },
}

describe('open orders polling', () => {
  let queryClient: QueryClient
  let unsubscribe: () => void

  function mockOrders(getMainnetOrders: () => Promise<EnrichedOrder[]>, twaps: object[] = []): void {
    getOrdersMock.mockReset().mockImplementation((_params, { chainId }) => {
      return chainId === 1 ? getMainnetOrders() : Promise.resolve([])
    })
    getTwapOrdersMock.mockReset().mockImplementation(async ({ chainId }) => ({ items: chainId === 1 ? twaps : [] }))
  }

  async function openPage(scope: string): Promise<() => string[] | undefined> {
    const store = createStore()
    store.set(queryClientAtom, queryClient)
    const queryAtom = openOrdersQueryAtomFamily({ owner: OWNER, scope, tokens: [AAPLX_MAINNET, AAPLX_ARBITRUM] })
    unsubscribe = store.sub(queryAtom, () => undefined)
    await jest.advanceTimersByTimeAsync(100)

    return () => store.get(queryAtom).data?.map(({ uid }) => uid)
  }

  async function countFullLoads(ms: number): Promise<number> {
    const countArbitrumLoads = (): number => getOrdersMock.mock.calls.filter(([, { chainId }]) => chainId !== 1).length
    const before = countArbitrumLoads()
    await jest.advanceTimersByTimeAsync(ms)

    return countArbitrumLoads() - before
  }

  beforeEach(() => {
    jest.useFakeTimers()
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  })

  afterEach(() => {
    unsubscribe()
    queryClient.clear()
    jest.useRealTimers()
  })

  it('loads every network every 15 seconds with a TWAP that is newer than another order', async () => {
    mockOrders(async () => [LIMIT], [NEWER_TWAP])
    const getUids = await openPage('newer-twap')

    expect(await countFullLoads(61_000)).toBe(4)
    expect(getUids()).toEqual(['twap', 'limit'])
  })

  it('loads every network every 15 seconds while an order changes on every refresh', async () => {
    let executed = 0
    mockOrders(async () => [{ ...LIMIT, executedBuyAmount: String((executed += 1_000)) }])
    await openPage('changing')

    expect(await countFullLoads(61_000)).toBe(4)
  })

  it('loads every network every 15 seconds while every load fails', async () => {
    mockOrders(async () => [LIMIT])
    const getUids = await openPage('failing')
    getOrdersMock.mockImplementation(() => Promise.reject(new Error('failed')))

    expect(await countFullLoads(61_000)).toBe(4)
    expect(getUids()).toEqual(['limit'])
  })

  it('keeps the orders of a network that fails and removes them once it reports them closed', async () => {
    mockOrders(async () => [LIMIT])
    const getUids = await openPage('one-fails')
    mockOrders(() => Promise.reject(new Error('failed')))
    await jest.advanceTimersByTimeAsync(40_000)
    expect(getUids()).toEqual(['limit'])

    mockOrders(async () => [])
    await jest.advanceTimersByTimeAsync(2_100)
    expect(getUids()).toEqual([])
  })
})
