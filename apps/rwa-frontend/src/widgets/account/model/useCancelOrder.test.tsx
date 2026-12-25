import { createStore, Provider } from 'jotai'
import type { ReactNode } from 'react'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TransactionNotFoundError, UserRejectedRequestError } from 'viem'
import { getConnection } from 'wagmi/actions'

import { act, renderHook } from '@testing-library/react'

import { useCancelOrder, useOrderCancellation } from './useCancelOrder'

import { cancelCowShedTwap } from '../api/cancelCowShedTwap'
import { cancelOrder } from '../api/cancelOrder'
import { OWNER } from '../lib/fixtures'

import type { OpenOrder } from '../api/openOrders'

import { getPublicClient } from '@/shared/lib/chain'

jest.mock('wagmi', () => ({ useConfig: () => ({}) }))
jest.mock('wagmi/actions', () => ({ getConnection: jest.fn() }))
jest.mock('@/shared/lib/chain', () => ({ ...jest.requireActual('@/shared/lib/chain'), getPublicClient: jest.fn() }))
jest.mock('../api/cancelOrder', () => ({ cancelOrder: jest.fn() }))
jest.mock('../api/cancelCowShedTwap', () => ({ cancelCowShedTwap: jest.fn() }))

const cancelOrderMock = cancelOrder as jest.Mock
const getPublicClientMock = getPublicClient as jest.Mock
const clientMock = {
  watchBlockNumber: jest.fn(),
  getTransactionReceipt: jest.fn(),
  getTransaction: jest.fn(),
  getTransactionCount: jest.fn(),
  getCode: jest.fn(),
}
const unwatchMock = jest.fn()
const TX_HASH = `0x${'ab'.repeat(32)}` as const
const PENDING_TX = { blockNumber: null, from: OWNER, nonce: 7 }
const PENDING = { status: 'pending', type: 'hard', chainId: 1, txHash: TX_HASH, owner: OWNER }
const ORDER = { uid: '0xuid', chainId: 1 } as OpenOrder

async function mineBlock(block: number): Promise<void> {
  await act(() => clientMock.watchBlockNumber.mock.calls[0][0].onBlockNumber(BigInt(block)))
}

function renderCancelOrder(): {
  result: { current: { cancel: ReturnType<typeof useCancelOrder>; state: ReturnType<typeof useOrderCancellation> } }
  invalidateQueries: jest.SpyInstance
} {
  const queryClient = new QueryClient()
  const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries')
  const store = createStore()
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  )
  const { result } = renderHook(() => ({ cancel: useCancelOrder(), state: useOrderCancellation(ORDER.uid) }), {
    wrapper,
  })

  return { result, invalidateQueries }
}

async function startCancelling(
  result: { current: { cancel: ReturnType<typeof useCancelOrder> } },
  order: OpenOrder = ORDER,
): Promise<void> {
  cancelOrderMock.mockResolvedValue(TX_HASH)

  await act(async () => {
    void result.current.cancel(order, 'hard')
  })
}

describe('useCancelOrder', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    ;(getConnection as jest.Mock).mockReturnValue({ address: OWNER })
    getPublicClientMock.mockReturnValue(clientMock)
    clientMock.watchBlockNumber.mockReturnValue(unwatchMock)
    clientMock.getTransactionReceipt.mockRejectedValue(new Error('No receipt'))
    clientMock.getTransaction.mockResolvedValue(PENDING_TX)
    clientMock.getTransactionCount.mockResolvedValue(7)
    clientMock.getCode.mockResolvedValue(undefined)
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.resetAllMocks()
    localStorage.clear()
  })

  it('keeps a soft-cancelled order cancelling until the next refresh of the open orders', async () => {
    cancelOrderMock.mockResolvedValue(null)
    const { result, invalidateQueries } = renderCancelOrder()

    await act(() => result.current.cancel(ORDER, 'soft'))

    expect(cancelOrderMock).toHaveBeenCalledWith(
      expect.objectContaining({ chainId: 1, orderUid: '0xuid', type: 'soft' }),
    )
    expect(result.current.state).toEqual({ status: 'pending', type: 'soft' })
    expect(invalidateQueries).not.toHaveBeenCalled()
  })

  it('cancels a TWAP placed by an EOA through its CoW Shed', async () => {
    const twap = { eventId: '0xuid', hash: `0x${'aa'.repeat(32)}`, cowShedAddress: '0xc0e' }
    ;(cancelCowShedTwap as jest.Mock).mockResolvedValue(TX_HASH)
    const { result } = renderCancelOrder()

    await startCancelling(result, { ...ORDER, type: 'twap', cowShedTwap: twap })

    expect(cancelCowShedTwap).toHaveBeenCalledWith(expect.objectContaining({ chainId: 1, twap }))
    expect(cancelOrderMock).not.toHaveBeenCalled()
    expect(result.current.state).toMatchObject(PENDING)
  })

  it('keeps a hard-cancelled order cancelling after its transaction is mined and refreshes the open orders', async () => {
    const { result, invalidateQueries } = renderCancelOrder()

    await startCancelling(result)
    await mineBlock(1)

    expect(result.current.state).toMatchObject(PENDING)
    expect(invalidateQueries).not.toHaveBeenCalled()

    clientMock.getTransactionReceipt.mockResolvedValue({ status: 'success' })
    await mineBlock(2)

    expect(getPublicClientMock).toHaveBeenCalledWith(1)
    expect(clientMock.getTransactionReceipt).toHaveBeenCalledWith({ hash: TX_HASH })
    expect(unwatchMock).toHaveBeenCalled()
    expect(result.current.state).toMatchObject({ ...PENDING, isMined: true })
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['rwa', 'open-orders'] })
  })

  it('reports a reverted cancellation transaction', async () => {
    const { result } = renderCancelOrder()

    await startCancelling(result)
    clientMock.getTransactionReceipt.mockResolvedValue({ status: 'reverted' })
    await mineBlock(1)

    expect(result.current.state).toEqual({
      status: 'failed',
      type: 'hard',
      error: 'The cancellation transaction reverted',
    })
  })

  it('reports a replaced transaction once its nonce is still used in the next block', async () => {
    const { result, invalidateQueries } = renderCancelOrder()

    await startCancelling(result)
    clientMock.getTransactionCount.mockResolvedValue(8)
    await mineBlock(1)

    expect(result.current.state).toMatchObject(PENDING)

    await mineBlock(2)

    expect(clientMock.getTransactionCount).toHaveBeenCalledWith({ address: OWNER })
    expect(result.current.state).toEqual({ status: 'replaced', type: 'hard' })
    expect(invalidateQueries).not.toHaveBeenCalled()
  })

  it('does not report a mined cancellation as replaced when its receipt arrives after the nonce', async () => {
    const { result, invalidateQueries } = renderCancelOrder()

    await startCancelling(result)
    clientMock.getTransactionCount.mockResolvedValue(8)
    clientMock.getTransactionReceipt
      .mockRejectedValueOnce(new Error('No receipt'))
      .mockResolvedValue({ status: 'success' })
    await mineBlock(1)

    expect(result.current.state).toMatchObject(PENDING)
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['rwa', 'open-orders'] })
  })

  it.each([
    ['Ethereum', 1, 60_000],
    ['Gnosis Chain', 100, 30_000],
    ['Arbitrum', 42161, 15_000],
  ])('reports a transaction unknown to %s as replaced after the grace period', async (_label, chainId, gracePeriod) => {
    const { result } = renderCancelOrder()

    clientMock.getTransaction.mockRejectedValue(new TransactionNotFoundError({ hash: TX_HASH }))
    await startCancelling(result, { ...ORDER, chainId })
    await act(() => jest.advanceTimersByTimeAsync(gracePeriod - 1))
    await mineBlock(1)
    await mineBlock(2)

    expect(result.current.state).toMatchObject({ status: 'pending' })

    await act(() => jest.advanceTimersByTimeAsync(1))
    await mineBlock(3)
    await mineBlock(4)

    expect(result.current.state).toEqual({ status: 'replaced', type: 'hard' })
  })

  it.each([
    ['an EOA with an EIP-7702 delegation', `0xef0100${'11'.repeat(20)}`, 'replaced'],
    ['a Safe, which can return a hash that is not on-chain', '0x6080', 'pending'],
  ])('reports an unknown transaction of %s', async (_label, code, status) => {
    const { result } = renderCancelOrder()

    clientMock.getCode.mockResolvedValue(code)
    clientMock.getTransaction.mockRejectedValue(new TransactionNotFoundError({ hash: TX_HASH }))
    await startCancelling(result)
    await act(() => jest.advanceTimersByTimeAsync(60_000))
    await mineBlock(1)
    await mineBlock(2)

    expect(result.current.state).toMatchObject({ status })
  })

  it('keeps the order cancelling while the network fails', async () => {
    const { result } = renderCancelOrder()

    clientMock.getTransaction.mockRejectedValue(new Error('Rate limited'))
    await startCancelling(result)
    await act(() => jest.advanceTimersByTimeAsync(60_000))
    await mineBlock(1)
    await mineBlock(2)

    expect(result.current.state).toMatchObject(PENDING)
  })

  it.each([
    ['every block', 0, 4],
    ['every 2 blocks after a minute', 61_000, 2],
    ['every 3 blocks after 5 minutes', 301_000, 2],
  ])('checks the transaction %s', async (_label, pendingFor, checksCount) => {
    const { result } = renderCancelOrder()

    await startCancelling(result)
    await act(() => jest.advanceTimersByTimeAsync(pendingFor))
    for (const block of [1, 2, 3, 4]) await mineBlock(block)

    expect(clientMock.getTransactionReceipt).toHaveBeenCalledTimes(checksCount)
  })

  it('replaces a failed cancellation as soon as it is tried again', async () => {
    cancelOrderMock.mockRejectedValueOnce(new Error('Order not found'))
    const { result } = renderCancelOrder()

    await act(() => result.current.cancel(ORDER, 'hard'))

    expect(result.current.state).toEqual({ status: 'failed', type: 'hard', error: 'Order not found' })

    let rejectSecond: (err: unknown) => void = () => undefined
    cancelOrderMock.mockReturnValueOnce(new Promise((_resolve, reject) => (rejectSecond = reject)))

    let cancelling: Promise<void> = Promise.resolve()
    await act(async () => {
      cancelling = result.current.cancel(ORDER, 'hard')
    })

    expect(result.current.state).toEqual({ status: 'signing', type: 'hard' })

    await act(async () => {
      rejectSecond(new Error('Still failing'))
      await cancelling
    })

    expect(result.current.state).toEqual({ status: 'failed', type: 'hard', error: 'Still failing' })
  })

  it('forgets the cancellation when the user rejects it in the wallet', async () => {
    cancelOrderMock.mockRejectedValue(new UserRejectedRequestError(new Error('User rejected')))
    const { result, invalidateQueries } = renderCancelOrder()

    await act(() => result.current.cancel(ORDER, 'soft'))

    expect(result.current.state).toBe(undefined)
    expect(invalidateQueries).not.toHaveBeenCalled()
  })
})
