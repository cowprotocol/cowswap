import { createStore, Provider } from 'jotai'
import type { ReactNode } from 'react'

import { QueryClient } from '@tanstack/query-core'

import { getAddressKey } from '@cowprotocol/cow-sdk'

import { act, renderHook, waitFor } from '@testing-library/react'
import { queryClientAtom } from 'jotai-tanstack-query'

import { filledOrdersAtom } from './balanceSnapshotAtoms'
import { loadChainBalanceSnapshot } from './loadChainBalances'
import { type AccountBalances, useAccountBalances } from './useAccountBalances'
import { type ChainBalancesCallbacks, watchChainBalances } from './watchChainBalances'

import { getLastTradeBlock } from '../api/tradeBlock'
import { AAPLX_MAINNET, OWNER, USDC } from '../lib/fixtures'

import type { RwaToken, RwaTokenList } from '@/entities/asset'

import { readTokenBalances } from '@/shared/api'

jest.mock('@/shared/api', () => ({ ...jest.requireActual('@/shared/api'), readTokenBalances: jest.fn() }))
jest.mock('../api/tradeBlock', () => ({ getLastTradeBlock: jest.fn() }))
jest.mock('./loadChainBalances', () => ({ loadChainBalanceSnapshot: jest.fn() }))
jest.mock('./watchChainBalances', () => ({ watchChainBalances: jest.fn() }))

const loadChainBalanceSnapshotMock = loadChainBalanceSnapshot as jest.Mock
const watchChainBalancesMock = watchChainBalances as jest.Mock

const CHAIN_IDS = [1, 56, 100, 137, 8453, 42161, 43114]
const TOKENS: RwaToken[] = CHAIN_IDS.map((chainId) => ({ ...AAPLX_MAINNET, chainId }))
const TOKEN_KEY = getAddressKey(AAPLX_MAINNET.address)
const TRADED_TOKENS = { sellToken: USDC, buyToken: AAPLX_MAINNET.address }
const TOKEN_LIST: RwaTokenList = {
  name: 'RWA',
  timestamp: '2026-10-01T00:00:00.000Z',
  version: { major: 1, minor: 0, patch: 0 },
  tokens: [],
}

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve(TOKEN_LIST) })
  loadChainBalanceSnapshotMock.mockReset().mockResolvedValue({ [TOKEN_KEY]: '2' })
  watchChainBalancesMock
    .mockReset()
    .mockImplementation((_chainId: number, _owner: string, _list: RwaTokenList, callbacks: ChainBalancesCallbacks) => {
      callbacks.onBalances({ [TOKEN_KEY]: '1' })

      return jest.fn()
    })
})

describe('useAccountBalances', () => {
  it('streams the chains that fit in the connection limit and loads the others once', async () => {
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>

    const { result } = renderHook(() => useAccountBalances(OWNER, TOKENS), { wrapper })

    await waitFor(() => expect(result.current.positions).toHaveLength(CHAIN_IDS.length))

    expect(watchChainBalancesMock.mock.calls.map(([chainId]) => chainId)).toEqual([1, 56, 100, 137, 8453])
    expect(loadChainBalanceSnapshotMock.mock.calls.map(([chainId]) => chainId).sort()).toEqual([42161, 43114])
    expect(result.current.positions?.map(({ token, balance }) => [token.chainId, balance])).toEqual(
      CHAIN_IDS.map((chainId) => [chainId, chainId === 42161 || chainId === 43114 ? '2' : '1']),
    )
    expect(result.current.failedChainIds).toEqual([])
  })

  it('shows the balances read over RPC when the streams are late', async () => {
    let resolveRead: (balances: Record<string, string>) => void = () => undefined
    const read = new Promise<Record<string, string>>((resolve) => (resolveRead = resolve))
    jest.mocked(readTokenBalances).mockReturnValue(read)
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const { result } = renderHook(() => useAccountBalances(OWNER, TOKENS), { wrapper })
    await waitFor(() => expect(result.current.positions).toHaveLength(CHAIN_IDS.length))

    act(() => result.current.refresh())
    expect(result.current.isFetching).toBe(true)

    resolveRead({ [TOKEN_KEY]: '7' })
    await waitFor(() => expect(result.current.isFetching).toBe(false))
    expect(result.current.positions?.map(({ balance }) => balance)).toEqual(CHAIN_IDS.map(() => '7'))
  })

  it('shows the balances of the last visit until new ones are streamed or loaded', async () => {
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const openPage = (owner: string, tokens = TOKENS): ReturnType<typeof renderHook<AccountBalances, unknown>> =>
      renderHook(() => useAccountBalances(owner, tokens), { wrapper })
    const getBalances = ({ positions }: AccountBalances): string[] | undefined => positions?.map((p) => p.balance)
    const first = openPage(OWNER)
    await waitFor(() => expect(first.result.current.positions).toHaveLength(CHAIN_IDS.length))
    first.unmount()

    const streams: ChainBalancesCallbacks[] = []
    watchChainBalancesMock.mockImplementation((_chainId, _owner, _list, callbacks: ChainBalancesCallbacks) => {
      streams.push(callbacks)

      return jest.fn()
    })
    loadChainBalanceSnapshotMock.mockReturnValue(new Promise(() => undefined))
    const second = openPage(OWNER)
    expect(getBalances(second.result.current)).toEqual(['1', '1', '1', '1', '1', '2', '2'])

    await waitFor(() => expect(streams).toHaveLength(5))
    act(() => streams[0].onBalances({ [TOKEN_KEY]: '9' }))
    expect(getBalances(second.result.current)).toEqual(['9', '1', '1', '1', '1', '2', '2'])
    second.unmount()

    expect(openPage('0x00000000000000000000000000000000000000bB').result.current.positions).toBeNull()
    expect(openPage(OWNER, TOKENS.slice(0, 1)).result.current.positions).toBeNull()
  })

  it.each(['before', 'during'])(
    'keeps a streamed balance that arrives %s a read by an outdated RPC node',
    async (moment) => {
      let resolveRead: (balances: Record<string, string>) => void = () => undefined
      jest.mocked(readTokenBalances).mockImplementation(() => new Promise((resolve) => (resolveRead = resolve)))
      const tokens = TOKENS.slice(0, 1)
      let stream: ChainBalancesCallbacks | undefined
      watchChainBalancesMock.mockImplementation(
        (_chainId: number, _owner: string, _list: RwaTokenList, callbacks: ChainBalancesCallbacks) => {
          stream = callbacks
          callbacks.onBalances({ [TOKEN_KEY]: '1' })

          return jest.fn()
        },
      )
      const store = createStore()
      store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
      const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
        <Provider store={store}>{children}</Provider>
      )
      const { result } = renderHook(() => useAccountBalances(OWNER, tokens), { wrapper })
      await waitFor(() => expect(result.current.positions).toHaveLength(1))
      const read = async (balance: string): Promise<void> => {
        resolveRead({ [TOKEN_KEY]: balance })
        await waitFor(() => expect(result.current.isFetching).toBe(false))
      }

      if (moment === 'before') act(() => stream?.onBalances({ [TOKEN_KEY]: '9' }))
      act(() => result.current.refresh())
      if (moment === 'during') act(() => stream?.onBalances({ [TOKEN_KEY]: '9' }))
      await read('1')
      expect(result.current.positions?.[0].balance).toBe('9')

      act(() => result.current.refresh())
      await read('9')
      act(() => result.current.refresh())
      await read('1')
      expect(result.current.positions?.[0].balance).toBe('1')
    },
  )

  it('reads the balance of a filled order at the block of its trade, once the trade is listed', async () => {
    const tokens = TOKENS.slice(0, 1)
    jest.mocked(getLastTradeBlock).mockReset().mockRejectedValueOnce(new Error('No trades')).mockResolvedValue(123n)
    jest
      .mocked(readTokenBalances)
      .mockReset()
      .mockResolvedValue({ [TOKEN_KEY]: '1' })
    watchChainBalancesMock.mockImplementation(
      (_chainId: number, _owner: string, _list: RwaTokenList, callbacks: ChainBalancesCallbacks) => {
        callbacks.onBalances({ [TOKEN_KEY]: '1' })
        callbacks.onBalances({ [TOKEN_KEY]: '9' })

        return jest.fn()
      },
    )
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const { result } = renderHook(() => useAccountBalances(OWNER, tokens), { wrapper })
    await waitFor(() => expect(result.current.positions).toHaveLength(1))

    act(() =>
      store.set(filledOrdersAtom, [
        { owner: OWNER, uid: '0xorder', chainId: 1, ...TRADED_TOKENS, executedBuyAmount: '1', until: Infinity },
      ]),
    )
    expect(result.current.isAwaitingFill).toBe(true)
    expect(readTokenBalances).not.toHaveBeenCalled()
    await waitFor(() => expect(result.current.isAwaitingFill).toBe(false), { timeout: 4_000 })

    expect(readTokenBalances).toHaveBeenCalledTimes(1)
    expect(readTokenBalances).toHaveBeenCalledWith(1, OWNER, [AAPLX_MAINNET.address], 123n)
    expect(result.current.positions?.[0].balance).toBe('1')
    expect(store.get(filledOrdersAtom)).toEqual([])
  })

  it.each([
    ['replaces a balance read that was started before it was loaded', 'refresh', false, '2'],
    ['does not replace a balance read that was started after it was loaded', 'refresh', true, '7'],
    ['does not replace a balance read after a fill', 'fill', false, '7'],
  ])('a snapshot %s', async (_, kind, isAfter, expected) => {
    jest.mocked(getLastTradeBlock).mockResolvedValue(100n)
    const resolveSnapshots: ((balances: Record<string, string>) => void)[] = []
    loadChainBalanceSnapshotMock.mockImplementation(() => new Promise((resolve) => resolveSnapshots.push(resolve)))
    jest.mocked(readTokenBalances).mockResolvedValue({ [TOKEN_KEY]: '7' })
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const { result } = renderHook(() => useAccountBalances(OWNER, TOKENS), { wrapper })
    await waitFor(() => expect(resolveSnapshots).toHaveLength(2))
    const loadSnapshot = (): Promise<void> =>
      act(async () => resolveSnapshots.forEach((resolve) => resolve({ [TOKEN_KEY]: '2' })))
    const getSnapshotBalance = (): string | undefined =>
      result.current.positions?.find(({ token }) => token.chainId === 42161)?.balance

    if (isAfter) {
      await loadSnapshot()
      await waitFor(() => expect(getSnapshotBalance()).toBe('2'))
      await new Promise((resolve) => setTimeout(resolve, 5))
    }
    await act(async () => {
      if (kind === 'fill')
        store.set(filledOrdersAtom, [
          { owner: OWNER, uid: '0xorder', chainId: 42161, ...TRADED_TOKENS, executedBuyAmount: '1', until: Infinity },
        ])
      else result.current.refresh()
    })
    await waitFor(() => expect(result.current.isFetching).toBe(false))
    if (!isAfter) await loadSnapshot()

    await waitFor(() => expect(getSnapshotBalance()).toBe(expected))
  })

  it.each([
    ['wallet', { owner: AAPLX_MAINNET.address }],
    ['asset', { buyToken: OWNER }],
  ])('does not wait for a filled order of another %s', async (_, other) => {
    const tokens = TOKENS.slice(0, 1)
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const { result } = renderHook(() => useAccountBalances(OWNER, tokens), { wrapper })
    await waitFor(() => expect(result.current.positions).toHaveLength(1))

    act(() =>
      store.set(filledOrdersAtom, [
        {
          owner: OWNER,
          uid: '0xorder',
          chainId: 1,
          ...TRADED_TOKENS,
          executedBuyAmount: '1',
          until: Infinity,
          ...other,
        },
      ]),
    )

    expect(result.current.isAwaitingFill).toBe(false)
    expect(store.get(filledOrdersAtom)).toHaveLength(1)
  })

  it('does not wait for a filled order that is found again too late', async () => {
    const tokens = TOKENS.slice(0, 1)
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const { result } = renderHook(() => useAccountBalances(OWNER, tokens), { wrapper })
    await waitFor(() => expect(result.current.positions).toHaveLength(1))

    act(() =>
      store.set(filledOrdersAtom, [
        { owner: OWNER, uid: '0xorder', chainId: 1, ...TRADED_TOKENS, executedBuyAmount: '1', until: 0 },
      ]),
    )

    expect(result.current.isAwaitingFill).toBe(false)
    expect(store.get(filledOrdersAtom)).toEqual([])
  })

  it('shows the newest loaded balance on return, not an older balance read', async () => {
    const resolveSnapshots: ((balances: Record<string, string>) => void)[] = []
    loadChainBalanceSnapshotMock.mockImplementation(() => new Promise((resolve) => resolveSnapshots.push(resolve)))
    jest.mocked(readTokenBalances).mockResolvedValue({ [TOKEN_KEY]: '7' })
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const getSnapshotBalance = ({ positions }: AccountBalances): string | undefined =>
      positions?.find(({ token }) => token.chainId === 42161)?.balance

    const { result, unmount } = renderHook(() => useAccountBalances(OWNER, TOKENS), { wrapper })
    await waitFor(() => expect(resolveSnapshots).toHaveLength(2))
    act(() => result.current.refresh())
    await waitFor(() => expect(getSnapshotBalance(result.current)).toBe('7'))
    await new Promise((resolve) => setTimeout(resolve, 5))
    await act(async () => resolveSnapshots.forEach((resolve) => resolve({ [TOKEN_KEY]: '2' })))
    await waitFor(() => expect(getSnapshotBalance(result.current)).toBe('2'))
    unmount()

    const { result: reopened } = renderHook(() => useAccountBalances(OWNER, TOKENS), { wrapper })
    expect(getSnapshotBalance(reopened.current)).toBe('2')
  })
})

describe('useAccountBalances with reads that overlap a filled order', () => {
  type Balances = Record<string, string>

  interface PendingRead {
    minBlock: bigint | undefined
    resolve(balance: string): Promise<void>
    reject(): Promise<void>
  }

  interface OpenedBalances {
    connect(owner: string | undefined): void
    reads: PendingRead[]
    fillOrder(): Promise<void>
    getBalance(): string | undefined
    isAwaitingFill(): boolean
    refresh(): void
    stream(balance: string): void
  }

  async function openBalances(): Promise<OpenedBalances> {
    const reads: PendingRead[] = []
    let callbacks: ChainBalancesCallbacks | undefined
    jest.mocked(getLastTradeBlock).mockResolvedValue(100n)
    jest.mocked(readTokenBalances).mockImplementation(
      (_chainId, _owner, _addresses, minBlock) =>
        new Promise<Balances>((resolve, reject) => {
          reads.push({
            minBlock,
            resolve: (balance) => act(async () => resolve({ [TOKEN_KEY]: balance })),
            reject: () => act(async () => reject(new Error('unknown block'))),
          })
        }),
    )
    watchChainBalancesMock.mockImplementation(
      (_chainId: number, _owner: string, _list: RwaTokenList, streamCallbacks: ChainBalancesCallbacks) => {
        callbacks = streamCallbacks
        streamCallbacks.onBalances({ [TOKEN_KEY]: '1' })

        return jest.fn()
      },
    )
    const tokens = TOKENS.slice(0, 1)
    const store = createStore()
    store.set(queryClientAtom, new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const { result, rerender } = renderHook(({ owner }) => useAccountBalances(owner, tokens), {
      initialProps: { owner: OWNER as string | undefined },
      wrapper,
    })
    await waitFor(() => expect(result.current.positions).toHaveLength(1))

    return {
      connect: (owner) => rerender({ owner }),
      reads,
      fillOrder: () =>
        act(async () =>
          store.set(filledOrdersAtom, [
            { owner: OWNER, uid: '0xorder', chainId: 1, ...TRADED_TOKENS, executedBuyAmount: '1', until: Infinity },
          ]),
        ),
      getBalance: () => result.current.positions?.[0]?.balance,
      isAwaitingFill: () => result.current.isAwaitingFill,
      refresh: () => act(() => result.current.refresh()),
      stream: (balance) => act(() => callbacks?.onBalances({ [TOKEN_KEY]: balance })),
    }
  }

  it('ignores an older read that finishes after the read of the fill', async () => {
    const { reads, fillOrder, getBalance, refresh } = await openBalances()
    refresh()
    await fillOrder()

    await reads[1].resolve('0')
    await reads[0].resolve('1')

    expect(getBalance()).toBeUndefined()
  })

  it('uses an older read when the read of the fill fails', async () => {
    const { reads, fillOrder, getBalance, refresh } = await openBalances()
    refresh()
    await fillOrder()

    await reads[1].reject()
    await reads[2].reject()
    await reads[0].resolve('7')

    expect(getBalance()).toBe('7')
  })

  it('reuses a running refresh, unless an order was filled since', async () => {
    const { reads, fillOrder, refresh } = await openBalances()
    refresh()
    refresh()
    expect(reads).toHaveLength(1)

    await fillOrder()
    refresh()
    expect(reads.map(({ minBlock }) => minBlock)).toEqual([undefined, 100n, 100n])

    await reads[2].resolve('0')
    refresh()
    expect(reads).toHaveLength(4)
  })

  it('ignores a read from before the same wallet was connected again', async () => {
    const { connect, reads, getBalance, refresh, stream } = await openBalances()
    refresh()

    connect(undefined)
    connect(OWNER)
    stream('9')
    await reads[0].resolve('5')

    expect(getBalance()).toBe('9')
  })

  it('does not wait for the read of a fill from before the same wallet was connected again', async () => {
    const { connect, fillOrder, isAwaitingFill } = await openBalances()
    await fillOrder()
    expect(isAwaitingFill()).toBe(true)

    connect(undefined)
    connect(OWNER)

    expect(isAwaitingFill()).toBe(false)
  })

  it.each(['a refresh', 'the read of the fill'])('keeps a balance streamed during %s', async (kind) => {
    const { reads, fillOrder, getBalance, refresh, stream } = await openBalances()
    if (kind === 'a refresh') refresh()
    else await fillOrder()

    stream('9')
    await reads[0].resolve('5')

    expect(getBalance()).toBe('9')
  })

  it('reads from the block of the fill on a retry and on later refreshes', async () => {
    const { reads, fillOrder, getBalance, refresh } = await openBalances()
    await fillOrder()

    await reads[0].reject()
    await reads[1].resolve('0')
    refresh()

    expect(reads.map(({ minBlock }) => minBlock)).toEqual([100n, 100n, 100n])
    expect(getBalance()).toBeUndefined()
  })
})
