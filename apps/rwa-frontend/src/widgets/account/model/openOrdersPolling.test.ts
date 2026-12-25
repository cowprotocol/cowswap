import { createStore } from 'jotai'

import { QueryClient } from '@tanstack/react-query'

import { type EnrichedOrder, getAddressKey, OrderKind, OrderStatus, SigningScheme } from '@cowprotocol/cow-sdk'
import type { OnPostedOrderPayload } from '@cowprotocol/events'

import { queryClientAtom } from 'jotai-tanstack-query'

import {
  type AccountQueryParams,
  activityQueryAtomFamily,
  addFilledOrderAtom,
  openOrdersQueryAtomFamily,
} from './accountQueryAtoms'
import { awaitedFillsQueryAtomFamily, chainBalancesQueryAtomFamily, filledOrdersAtom } from './balanceSnapshotAtoms'
import { knownBalancesAtom } from './knownBalancesAtom'
import { loadChainBalanceSnapshot } from './loadChainBalances'
import {
  addPostedOrderAtom,
  POSTED_ORDERS_STORAGE_KEY,
  postedOrdersAtom,
  removePostedOrdersAtom,
} from './postedOrdersAtom'

import { AAPLX_ARBITRUM, AAPLX_MAINNET, OWNER, USDC } from '../lib/fixtures'
import { getKnownBalancesKey } from '../lib/knownBalances'

import type { OpenOrder } from '../api/openOrders'

import { orderBookApi, programmaticOrderApi, readTokenBalances, RWA_QUERY_KEY_ROOT } from '@/shared/api'

jest.mock('@/shared/api', () => ({
  ...jest.requireActual('@/shared/api'),
  orderBookApi: { getOrder: jest.fn(), getOrders: jest.fn(), getTrades: jest.fn() },
  programmaticOrderApi: {
    getTwapOrders: jest.fn(),
    getDeployedCowSheds: jest.fn().mockResolvedValue({ items: [] }),
  },
  readTokenBalances: jest.fn(),
  readTokensMetadata: jest.fn().mockResolvedValue({}),
}))

jest.mock('@/shared/lib/chain', () => ({ ...jest.requireActual('@/shared/lib/chain'), getPublicClient: () => null }))
jest.mock('./loadChainBalances', () => ({ loadChainBalanceSnapshot: jest.fn() }))
jest.mock('@/entities/asset', () => ({
  ...jest.requireActual('@/entities/asset'),
  tokenListQueryOptions: () => ({ queryKey: ['token-list'], queryFn: () => ({ tokens: [] }) }),
}))

const getOrderMock = orderBookApi.getOrder as jest.Mock
const getTradesMock = orderBookApi.getTrades as jest.Mock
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
const OTHER_ASSET = { ...AAPLX_MAINNET, address: '0x00000000000000000000000000000000000000A1' }
const EXPIRED = { ...LIMIT, status: OrderStatus.EXPIRED }
const FILLED = {
  ...LIMIT,
  status: OrderStatus.FULFILLED,
  executedBuyAmount: '1000000',
  executedSellAmount: '229000000',
  executedSellAmountBeforeFees: '229000000',
}
const TRADE = {
  orderUid: 'limit',
  blockNumber: 7,
  logIndex: 1,
  sellToken: USDC,
  sellAmount: '229000000',
  buyToken: AAPLX_MAINNET.address,
  buyAmount: '1000000',
  txHash: '0x01',
}
const POSTED = {
  chainId: 1,
  owner: OWNER,
  orderUid: 'posted',
  orderType: 'LIMIT',
  inputToken: { address: USDC, symbol: 'USDC', decimals: 6 },
  outputToken: AAPLX_MAINNET,
  inputAmount: 230_000_000n,
  outputAmount: 1_000_000n,
} as unknown as OnPostedOrderPayload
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

let queryClient: QueryClient
let store: ReturnType<typeof createStore>
let unsubscribe: () => void

async function countFullLoads(ms: number): Promise<number> {
  const countArbitrumLoads = (): number => getOrdersMock.mock.calls.filter(([, { chainId }]) => chainId !== 1).length
  const before = countArbitrumLoads()
  await jest.advanceTimersByTimeAsync(ms)

  return countArbitrumLoads() - before
}

function getCachedUids(scope: string): string[] | undefined {
  return queryClient
    .getQueryData<OpenOrder[]>([RWA_QUERY_KEY_ROOT, 'open-orders', getAddressKey(OWNER), scope])
    ?.map(({ uid }) => uid)
}

function getParams(scope: string): AccountQueryParams {
  return { owner: OWNER, scope, tokens: [AAPLX_MAINNET, AAPLX_ARBITRUM] }
}

function mockOrders(getMainnetOrders: () => Promise<EnrichedOrder[]>, twaps: object[] = []): void {
  getOrdersMock.mockReset().mockImplementation((_params, { chainId }) => {
    return chainId === 1 ? getMainnetOrders() : Promise.resolve([])
  })
  getOrderMock.mockReset().mockImplementation(async (uid) => {
    const order = (await getMainnetOrders()).find((item) => item.uid === uid)

    return order ?? Promise.reject(new Error('failed'))
  })
  getTwapOrdersMock.mockReset().mockImplementation(async ({ chainId }) => ({ items: chainId === 1 ? twaps : [] }))
}

async function openPage(scope: string): Promise<() => string[] | undefined> {
  const queryAtom = openOrdersQueryAtomFamily(getParams(scope))
  unsubscribe = store.sub(queryAtom, () => undefined)
  await jest.advanceTimersByTimeAsync(100)

  return () => store.get(queryAtom).data?.map(({ uid }) => uid)
}

function postInAnotherTab(): { key: string; value: string | null } {
  createStore().set(addPostedOrderAtom, POSTED)

  return { key: POSTED_ORDERS_STORAGE_KEY, value: localStorage.getItem(POSTED_ORDERS_STORAGE_KEY) }
}

beforeEach(() => {
  jest.useFakeTimers()
  localStorage.clear()
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  store = createStore()
  store.set(queryClientAtom, queryClient)
  getOrderMock.mockReset().mockRejectedValue(new Error('failed'))
  getTradesMock.mockReset().mockResolvedValue([])
})

afterEach(() => {
  unsubscribe()
  queryClient.clear()
  jest.useRealTimers()
})

describe('open orders polling', () => {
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
    getOrderMock.mockResolvedValue(EXPIRED)
    await jest.advanceTimersByTimeAsync(2_100)
    expect(getUids()).toEqual([])
  })

  it('does not load the order history between the full loads', async () => {
    mockOrders(async () => [LIMIT])
    await openPage('no-history')
    getOrdersMock.mockClear()
    getOrderMock.mockClear()
    await jest.advanceTimersByTimeAsync(14_000)

    expect(getOrdersMock.mock.calls.length).toBeGreaterThanOrEqual(6)
    expect([...new Set(getOrdersMock.mock.calls.map(([{ limit }]) => limit))]).toEqual([20])
    expect(getOrderMock).not.toHaveBeenCalled()
  })

  it('shows a posted order until the order book lists it, for a minute at most', async () => {
    mockOrders(async () => [])
    const getUids = await openPage('posted')
    expect(getUids()).toEqual([])

    store.set(addPostedOrderAtom, POSTED)
    await jest.advanceTimersByTimeAsync(0)
    expect(getUids()).toEqual(['posted'])
    await jest.advanceTimersByTimeAsync(20_000)
    expect(getUids()).toEqual(['posted'])

    mockOrders(async () => [{ ...LIMIT, uid: 'posted' }])
    await jest.advanceTimersByTimeAsync(2_100)
    mockOrders(async () => [])
    getOrderMock.mockResolvedValue({ ...EXPIRED, uid: 'posted' })
    await jest.advanceTimersByTimeAsync(2_100)
    expect(getUids()).toEqual([])

    mockOrders(async () => [])
    store.set(addPostedOrderAtom, POSTED)
    await jest.advanceTimersByTimeAsync(76_000)
    expect(getUids()).toEqual([])
  })

  it('shows a posted order at once on a page that is not loaded yet, while its networks are still loading', async () => {
    store.set(addPostedOrderAtom, POSTED)
    mockOrders(() => new Promise(() => undefined))
    const getUids = await openPage('posted-not-loaded')

    expect(getUids()).toEqual(['posted'])
  })

  it('shows a posted order at once on a page that was loaded as empty before', async () => {
    mockOrders(async () => [])
    await openPage('posted-portfolio')
    unsubscribe()
    store.set(addPostedOrderAtom, POSTED)
    mockOrders(() => new Promise(() => undefined))
    const getUids = await openPage('posted-portfolio')

    expect(getUids()).toEqual(['posted'])
  })

  it('shows an order at once that is posted in another browser tab', async () => {
    mockOrders(async () => [])
    const getUids = await openPage('posted-other-tab')
    const { value, key } = postInAnotherTab()
    window.dispatchEvent(new StorageEvent('storage', { key, newValue: value, storageArea: localStorage }))
    await jest.advanceTimersByTimeAsync(100)

    expect(getUids()).toEqual(['posted'])
  })

  it('checks an order that was posted long ago by its ID, and forgets it when it is closed', async () => {
    postInAnotherTab()
    jest.setSystemTime(Date.now() + 3_600_000)
    store = createStore()
    store.set(queryClientAtom, queryClient)
    mockOrders(() => new Promise(() => undefined))
    getOrderMock.mockResolvedValue({ ...LIMIT, uid: 'posted' })
    const getUids = await openPage('posted-reload')
    expect(getUids()).toEqual(['posted'])
    unsubscribe()

    getOrderMock.mockResolvedValue({ ...EXPIRED, uid: 'posted' })
    const getOtherUids = await openPage('posted-reload-closed')
    expect(getOtherUids()).toBeUndefined()
    expect(localStorage.getItem(POSTED_ORDERS_STORAGE_KEY)).toBe('[]')
  })

  it('waits for a posted TWAP on every page, and lists it within 2 seconds', async () => {
    mockOrders(async () => [])
    await openPage('posted-twap')
    const queryAtom = openOrdersQueryAtomFamily(getParams('posted-twap'))
    store.set(addPostedOrderAtom, { ...POSTED, orderType: 'TWAP', orderUid: 'twap' } as OnPostedOrderPayload)
    await jest.advanceTimersByTimeAsync(100)
    expect(store.get(queryAtom).isAwaitingOrder).toBe(true)

    mockOrders(async () => [], [NEWER_TWAP])
    await jest.advanceTimersByTimeAsync(2_100)
    expect(store.get(queryAtom).data?.map(({ uid }) => uid)).toEqual(['twap'])
    expect(store.get(queryAtom).isAwaitingOrder).toBe(false)
  })

  it('shows the orders of a network while another one is still loading', async () => {
    getTwapOrdersMock.mockReset().mockResolvedValue({ items: [] })
    getOrdersMock
      .mockReset()
      .mockImplementation(async (_params, { chainId }) => (chainId === 1 ? [LIMIT] : new Promise(() => undefined)))
    const getUids = await openPage('first-network')

    expect(getUids()).toEqual(['limit'])
  })

  it('keeps the TWAP parts between the full loads while the TWAP service fails', async () => {
    const fullAppData = JSON.stringify({ metadata: { orderClass: { orderClass: 'twap' } } })
    mockOrders(async () => [{ ...LIMIT, uid: 'part', fullAppData }, LIMIT])
    getTwapOrdersMock.mockRejectedValue(new Error('failed'))
    const getUids = await openPage('twap-parts')
    await jest.advanceTimersByTimeAsync(5_000)

    expect(getUids()).toEqual(['part', 'limit'])
  })

  it('replaces the TWAP parts with the TWAP at once when the TWAP service works again', async () => {
    const fullAppData = JSON.stringify({ metadata: { orderClass: { orderClass: 'twap' } } })
    mockOrders(async () => [{ ...LIMIT, uid: 'part', fullAppData }, LIMIT])
    getTwapOrdersMock.mockRejectedValue(new Error('failed'))
    const getUids = await openPage('twap-recovery')
    expect(getUids()).toEqual(['part', 'limit'])

    getTwapOrdersMock.mockImplementation(async ({ chainId }) => ({ items: chainId === 1 ? [NEWER_TWAP] : [] }))
    await jest.advanceTimersByTimeAsync(2_100)
    expect(getUids()).toEqual(['twap', 'limit'])
  })

  it('checks every order that was posted long ago, 5 at a time, while the networks are still loading', async () => {
    const orderUids = Array.from({ length: 12 }, (_, index) => `posted-${index}`)
    orderUids.forEach((orderUid) => store.set(addPostedOrderAtom, { ...POSTED, orderUid }))
    await jest.advanceTimersByTimeAsync(61_000)
    mockOrders(() => new Promise(() => undefined))
    getOrderMock.mockImplementation(async (uid) => {
      await new Promise((resolve) => setTimeout(resolve, 300))

      return { ...LIMIT, uid }
    })
    const getUids = await openPage('posted-batches')
    expect(getOrderMock).toHaveBeenCalledTimes(5)

    await jest.advanceTimersByTimeAsync(900)
    expect(getUids()?.sort()).toEqual([...orderUids].sort())
  })

  it('keeps the posted orders in memory while the browser blocks the storage', () => {
    const blocked = jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('blocked')
    })
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const getIds = (): string[] => store.get(postedOrdersAtom).map(({ id }) => id)
    store.set(addPostedOrderAtom, { ...POSTED, orderUid: 'first' })
    store.set(addPostedOrderAtom, { ...POSTED, orderUid: 'second' })
    const added = getIds()
    store.set(removePostedOrdersAtom, ['second'])
    const rest = getIds()
    blocked.mockRestore()
    warn.mockRestore()

    expect(added).toEqual(['second', 'first'])
    expect(rest).toEqual(['first'])
  })

  it('adds an order that is placed elsewhere within 2 seconds on a network with open orders', async () => {
    mockOrders(async () => [LIMIT])
    const getUids = await openPage('elsewhere')
    mockOrders(async () => [{ ...LIMIT, uid: 'new', creationDate: new Date().toISOString() }, LIMIT])
    await jest.advanceTimersByTimeAsync(2_100)

    expect(getUids()).toEqual(['new', 'limit'])
  })

  it('does not show a posted order that was filled while no list was open', async () => {
    const orderUid = `0x${'ab'.repeat(56)}`
    mockOrders(async () => [])
    await openPage('posted-filled-portfolio')
    unsubscribe()
    await openPage('posted-filled-asset')
    store.set(addPostedOrderAtom, { ...POSTED, orderUid })
    unsubscribe()

    getOrderMock.mockResolvedValue({ ...FILLED, uid: orderUid })
    const getUids = await openPage('posted-filled-portfolio')

    expect(getUids()).toEqual([])
  })

  it('does not bring a closed order back from a load of another page that was started before', async () => {
    mockOrders(async () => [LIMIT])
    await openPage('pending-asset')
    unsubscribe()
    await openPage('pending-portfolio')
    let resolveOrders: (orders: EnrichedOrder[]) => void = () => undefined
    mockOrders(() => new Promise((resolve) => (resolveOrders = resolve)))
    void queryClient.refetchQueries({ queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders'], type: 'active' })
    await jest.advanceTimersByTimeAsync(0)
    const resolvePortfolioOrders = resolveOrders
    unsubscribe()

    mockOrders(async () => [])
    await openPage('pending-asset')
    expect(getCachedUids('pending-portfolio')).toEqual([])
    resolvePortfolioOrders([LIMIT])
    await jest.advanceTimersByTimeAsync(100)

    expect(getCachedUids('pending-portfolio')).toEqual([])
  })

  it('removes a closed order from the lists of the other pages, and keeps a partially filled one', async () => {
    mockOrders(async () => [LIMIT, { ...LIMIT, uid: 'partial' }])
    await openPage('closed-asset')
    unsubscribe()
    await openPage('closed-portfolio')

    const partial = { ...LIMIT, uid: 'partial', executedBuyAmount: '400000' }
    mockOrders(async () => [partial])
    getOrderMock.mockImplementation(async (uid) => (uid === 'partial' ? partial : EXPIRED))
    await jest.advanceTimersByTimeAsync(2_100)

    expect(getCachedUids('closed-portfolio')).toEqual(['partial'])
    expect(getCachedUids('closed-asset')).toEqual(['partial'])
  })
})

describe('when an order is filled', () => {
  async function openActivity(scope: string): Promise<() => unknown[] | undefined> {
    const activityAtom = activityQueryAtomFamily(getParams(scope))
    const unsubscribeOrders = unsubscribe
    const unsubscribeActivity = store.sub(activityAtom, () => undefined)
    unsubscribe = () => {
      unsubscribeOrders()
      unsubscribeActivity()
    }
    await jest.advanceTimersByTimeAsync(100)

    return () => store.get(activityAtom).data?.map(({ id, assetAmount }) => [id, assetAmount])
  }

  it('shows it in the activity of every page before its trade is listed, then only the trade', async () => {
    mockOrders(async () => [LIMIT])
    const getUids = await openPage('fill')
    const getActivity = await openActivity('fill')
    expect(getActivity()).toEqual([])

    mockOrders(async () => [])
    getOrderMock.mockResolvedValue(FILLED)
    await jest.advanceTimersByTimeAsync(2_100)
    expect(getUids()).toEqual([])
    expect(getActivity()).toEqual([['limit:filled', '1000000']])

    let resolveTrades: (trades: object[]) => void = () => undefined
    getTradesMock.mockReturnValue(new Promise((resolve) => (resolveTrades = resolve)))
    const getOtherActivity = await openActivity('fill-other-page')
    expect(getOtherActivity()).toEqual([['limit:filled', '1000000']])

    getTradesMock.mockImplementation(async (_params, { chainId }) => (chainId === 1 ? [TRADE] : []))
    resolveTrades([])
    await jest.advanceTimersByTimeAsync(60_100)
    expect(getActivity()).toEqual([['limit:7:1', '1000000']])
    expect(getOtherActivity()).toEqual([['limit:7:1', '1000000']])
  })

  it('shows it in an activity that is open already, whichever page noticed the fill', async () => {
    mockOrders(async () => [LIMIT])
    await openPage('fill-noticed')
    const getOtherActivity = await openActivity('fill-already-open')
    expect(getOtherActivity()).toEqual([])

    mockOrders(async () => [])
    getOrderMock.mockResolvedValue(FILLED)
    await jest.advanceTimersByTimeAsync(2_100)

    expect(getOtherActivity()).toEqual([['limit:filled', '1000000']])
  })

  it('shows a swap of one asset for another in the activity of both', async () => {
    const executed = { executedBuyAmount: '7', executedSellAmount: '5', executedSellAmountBeforeFees: '5' }
    const order = { ...FILLED, ...executed, sellToken: OTHER_ASSET.address, buyToken: AAPLX_MAINNET.address }
    const other = { owner: OWNER, scope: 'swap-other', tokens: [OTHER_ASSET] }
    mockOrders(async () => [])
    await openPage('swap-asset')
    store.set(addFilledOrderAtom, getParams('swap-asset'), { chainId: 1, order })
    await jest.advanceTimersByTimeAsync(100)

    expect(store.get(activityQueryAtomFamily(getParams('swap-asset'))).data).toMatchObject([
      { side: 'buy', assetAmount: '7', counterAmount: '5' },
    ])
    expect(store.get(activityQueryAtomFamily(other)).data).toMatchObject([
      { side: 'sell', assetAmount: '5', counterAmount: '7', counterToken: { symbol: AAPLX_MAINNET.symbol } },
    ])
  })

  it('shows only the part of it that is not listed yet', async () => {
    const listed = { ...TRADE, buyAmount: '400000', sellAmount: '91600000' }
    getTradesMock.mockImplementation(async (_params, { chainId }) => (chainId === 1 ? [listed] : []))
    mockOrders(async () => [LIMIT])
    await openPage('fill-part')
    const getActivity = await openActivity('fill-part')

    mockOrders(async () => [])
    getOrderMock.mockResolvedValue(FILLED)
    await jest.advanceTimersByTimeAsync(2_100)

    expect(getActivity()).toEqual([
      ['limit:filled', '600000'],
      ['limit:7:1', '400000'],
    ])
  })

  it('does not show a cancelled order in the activity', async () => {
    mockOrders(async () => [LIMIT])
    await openPage('cancelled')
    const getActivity = await openActivity('cancelled')

    mockOrders(async () => [])
    getOrderMock.mockResolvedValue({ ...LIMIT, status: OrderStatus.CANCELLED })
    await jest.advanceTimersByTimeAsync(2_100)

    expect(getActivity()).toEqual([])
  })

  it('waits for the trade in the balances, and keeps it when an older snapshot is loaded', async () => {
    const tokenKey = getAddressKey(AAPLX_MAINNET.address)
    jest.mocked(loadChainBalanceSnapshot).mockResolvedValue({ [tokenKey]: '0' })
    jest.mocked(readTokenBalances).mockResolvedValue({ [tokenKey]: '1000000' })
    mockOrders(async () => [LIMIT])
    const balancesAtom = chainBalancesQueryAtomFamily({ owner: OWNER, chainId: 1 })
    const awaitedAtom = awaitedFillsQueryAtomFamily(OWNER)
    const unsubscribes = [balancesAtom, awaitedAtom].map((item) => store.sub(item, () => undefined))
    await openPage('fill-balances')

    mockOrders(async () => [])
    getOrderMock.mockResolvedValue(FILLED)
    await jest.advanceTimersByTimeAsync(5_000)
    expect(store.get(awaitedAtom).data).toEqual(['limit'])
    expect(store.get(balancesAtom).data).toEqual({ [tokenKey]: '0' })

    getTradesMock.mockResolvedValue([TRADE])
    await jest.advanceTimersByTimeAsync(2_100)
    expect(store.get(awaitedAtom).data).toEqual([])
    expect(store.get(balancesAtom).data).toEqual({ [tokenKey]: '1000000' })

    await store.get(balancesAtom).refetch()
    await jest.advanceTimersByTimeAsync(0)
    expect(store.get(balancesAtom).data).toEqual({ [tokenKey]: '1000000' })
    unsubscribes.forEach((stop) => stop())
  })

  it('reads the balances once when the trade form and the order book both report it', async () => {
    const awaitedAtom = awaitedFillsQueryAtomFamily(OWNER)
    jest.mocked(readTokenBalances).mockResolvedValue({})
    getTradesMock.mockResolvedValue([TRADE])
    getOrderMock.mockResolvedValue(FILLED)
    mockOrders(async () => [LIMIT])
    const getUids = await openPage('fill-twice')
    store.set(addFilledOrderAtom, getParams('fill-twice'), { chainId: 1, order: FILLED })
    await jest.advanceTimersByTimeAsync(100)
    expect(getUids()).toEqual(['limit'])
    expect(store.get(awaitedAtom).data).toEqual([])

    mockOrders(async () => [])
    getOrderMock.mockResolvedValue(FILLED)
    await jest.advanceTimersByTimeAsync(2_100)

    expect(getUids()).toEqual([])
    expect(store.get(filledOrdersAtom)).toHaveLength(1)
  })

  it('has the balances of an asset page read when no balance snapshot is shown', async () => {
    const tokenKey = getAddressKey(AAPLX_MAINNET.address)
    const knownKey = getKnownBalancesKey(OWNER, [AAPLX_MAINNET])
    jest.mocked(readTokenBalances).mockResolvedValue({ [tokenKey]: '1000000' })
    store.set(knownBalancesAtom, { [knownKey]: { 1: { balances: { [tokenKey]: '0' }, updatedAt: 1 } } })
    getTradesMock.mockResolvedValue([TRADE])
    mockOrders(async () => [LIMIT])
    await openPage('fill-streamed')

    mockOrders(async () => [])
    getOrderMock.mockResolvedValue(FILLED)
    await jest.advanceTimersByTimeAsync(2_100)

    expect(store.get(filledOrdersAtom)).toMatchObject([
      { owner: OWNER, uid: 'limit', chainId: 1, executedBuyAmount: '1000000' },
    ])
    expect(store.get(knownBalancesAtom)[knownKey]?.[1]?.balances).toEqual({ [tokenKey]: '1000000' })
  })

  it('updates the balances of both assets when one is swapped for another on an asset page', async () => {
    const sold = getAddressKey(AAPLX_MAINNET.address)
    const bought = getAddressKey(OTHER_ASSET.address)
    const executed = { executedBuyAmount: '1000000', executedSellAmount: '5', executedSellAmountBeforeFees: '5' }
    const order = { ...FILLED, ...executed, sellToken: AAPLX_MAINNET.address, buyToken: OTHER_ASSET.address }
    jest.mocked(loadChainBalanceSnapshot).mockResolvedValue({ [sold]: '5', [bought]: '0' })
    jest
      .mocked(readTokenBalances)
      .mockImplementation(async (_chainId, _owner, addresses) =>
        Object.fromEntries(addresses.map(getAddressKey).map((key) => [key, key === bought ? '1000000' : '0'])),
      )
    getTradesMock.mockResolvedValue([TRADE])
    mockOrders(async () => [])
    await openPage('fill-two-assets')
    store.set(addFilledOrderAtom, getParams('fill-two-assets'), { chainId: 1, order })
    await jest.advanceTimersByTimeAsync(100)

    const balancesAtom = chainBalancesQueryAtomFamily({ owner: OWNER, chainId: 1 })
    const stop = store.sub(balancesAtom, () => undefined)
    await jest.advanceTimersByTimeAsync(100)
    expect(store.get(balancesAtom).data).toEqual({ [sold]: '0', [bought]: '1000000' })
    stop()
  })

  it('updates the balances after a partial fill without waiting for them', async () => {
    const tokenKey = getAddressKey(AAPLX_MAINNET.address)
    const partial = { executedBuyAmount: '400000', executedSellAmount: '91600000' }
    jest.mocked(loadChainBalanceSnapshot).mockResolvedValue({ [tokenKey]: '0' })
    jest.mocked(readTokenBalances).mockResolvedValue({ [tokenKey]: '400000' })
    mockOrders(async () => [LIMIT])
    const balancesAtom = chainBalancesQueryAtomFamily({ owner: OWNER, chainId: 1 })
    const awaitedAtom = awaitedFillsQueryAtomFamily(OWNER)
    const unsubscribes = [balancesAtom, awaitedAtom].map((item) => store.sub(item, () => undefined))
    await openPage('partial-balances')

    mockOrders(async () => [{ ...LIMIT, ...partial }])
    getOrderMock.mockResolvedValue({ ...LIMIT, ...partial })
    await jest.advanceTimersByTimeAsync(5_000)
    expect(getOrderMock).toHaveBeenCalled()
    expect(store.get(awaitedAtom).data).toEqual([])
    expect(store.get(balancesAtom).data).toEqual({ [tokenKey]: '0' })

    getTradesMock.mockResolvedValue([{ ...TRADE, buyAmount: '400000', sellAmount: '91600000' }])
    await jest.advanceTimersByTimeAsync(2_100)
    expect(store.get(awaitedAtom).data).toEqual([])
    expect(store.get(balancesAtom).data).toEqual({ [tokenKey]: '400000' })
    unsubscribes.forEach((stop) => stop())
  })

  it('waits for a trade of the asset page in balances that are opened later', async () => {
    const tokenKey = getAddressKey(AAPLX_MAINNET.address)
    jest.mocked(loadChainBalanceSnapshot).mockResolvedValue({ [tokenKey]: '0' })
    jest.mocked(readTokenBalances).mockResolvedValue({ [tokenKey]: '1000000' })
    mockOrders(async () => [])
    await openPage('fill-event')
    store.set(addFilledOrderAtom, getParams('fill-event'), { chainId: 1, order: FILLED })

    const balancesAtom = chainBalancesQueryAtomFamily({ owner: OWNER, chainId: 1 })
    const awaitedAtom = awaitedFillsQueryAtomFamily(OWNER)
    const unsubscribes = [balancesAtom, awaitedAtom].map((item) => store.sub(item, () => undefined))
    await jest.advanceTimersByTimeAsync(1_000)
    expect(store.get(awaitedAtom).data).toEqual(['limit'])

    getTradesMock.mockResolvedValue([TRADE])
    await jest.advanceTimersByTimeAsync(2_100)
    expect(store.get(awaitedAtom).data).toEqual([])
    expect(store.get(balancesAtom).data).toEqual({ [tokenKey]: '1000000' })
    unsubscribes.forEach((stop) => stop())
  })

  it('stops waiting for the balances after a minute', async () => {
    jest.mocked(loadChainBalanceSnapshot).mockResolvedValue({})
    getTradesMock.mockReturnValue(new Promise(() => undefined))
    mockOrders(async () => [LIMIT])
    const balancesAtom = chainBalancesQueryAtomFamily({ owner: OWNER, chainId: 1 })
    const awaitedAtom = awaitedFillsQueryAtomFamily(OWNER)
    const unsubscribes = [balancesAtom, awaitedAtom].map((item) => store.sub(item, () => undefined))
    await openPage('fill-timeout')

    mockOrders(async () => [])
    getOrderMock.mockResolvedValue(FILLED)
    await jest.advanceTimersByTimeAsync(50_000)
    expect(store.get(awaitedAtom).data).toEqual(['limit'])
    await jest.advanceTimersByTimeAsync(13_000)
    expect(store.get(awaitedAtom).data).toEqual([])
    unsubscribes.forEach((stop) => stop())
  })
})
