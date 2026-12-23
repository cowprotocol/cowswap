import { createStore, Provider } from 'jotai'
import type { ReactNode } from 'react'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TransactionNotFoundError, UserRejectedRequestError } from 'viem'

import { act, renderHook } from '@testing-library/react'

import { useCancelOrder, useOrderCancellation } from './useCancelOrder'

import { cancelCowShedTwap } from '../api/cancelCowShedTwap'
import { cancelOrder } from '../api/cancelOrder'

import type { OpenOrder } from '../api/openOrders'

import { getPublicClient } from '@/shared/lib/chain'

jest.mock('wagmi', () => ({ useConfig: () => ({}) }))
jest.mock('@/shared/lib/chain', () => ({ ...jest.requireActual('@/shared/lib/chain'), getPublicClient: jest.fn() }))
jest.mock('../api/cancelOrder', () => ({ cancelOrder: jest.fn() }))
jest.mock('../api/cancelCowShedTwap', () => ({ cancelCowShedTwap: jest.fn() }))

const cancelOrderMock = cancelOrder as jest.Mock
const getPublicClientMock = getPublicClient as jest.Mock
const waitForReceiptMock = jest.fn()
const getTransactionMock = jest.fn()
const TX_HASH = `0x${'ab'.repeat(32)}`
const ORDER = { uid: '0xuid', chainId: 1 } as OpenOrder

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

describe('useCancelOrder', () => {
  beforeEach(() =>
    getPublicClientMock.mockReturnValue({
      waitForTransactionReceipt: waitForReceiptMock,
      getTransaction: getTransactionMock,
    }),
  )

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
    waitForReceiptMock.mockResolvedValue({ status: 'success' })
    const { result } = renderCancelOrder()

    await act(() => result.current.cancel({ ...ORDER, type: 'twap', cowShedTwap: twap }, 'hard'))

    expect(cancelCowShedTwap).toHaveBeenCalledWith(expect.objectContaining({ chainId: 1, twap }))
    expect(cancelOrderMock).not.toHaveBeenCalled()
    expect(result.current.state).toEqual({ status: 'pending', type: 'hard', chainId: 1, txHash: TX_HASH })
  })

  it('keeps a hard-cancelled order cancelling after its transaction is mined and refreshes the open orders', async () => {
    let confirm: (receipt: { status: string }) => void = () => undefined
    cancelOrderMock.mockResolvedValue(TX_HASH)
    waitForReceiptMock.mockReturnValue(new Promise((resolve) => (confirm = resolve)))
    const { result, invalidateQueries } = renderCancelOrder()

    let cancelling: Promise<void> = Promise.resolve()
    await act(async () => {
      cancelling = result.current.cancel(ORDER, 'hard')
    })

    expect(result.current.state).toEqual({ status: 'pending', type: 'hard', chainId: 1, txHash: TX_HASH })

    await act(async () => {
      confirm({ status: 'success' })
      await cancelling
    })

    expect(getPublicClientMock).toHaveBeenCalledWith(1)
    expect(waitForReceiptMock).toHaveBeenCalledWith(expect.objectContaining({ hash: TX_HASH }))
    expect(result.current.state).toEqual({ status: 'pending', type: 'hard', chainId: 1, txHash: TX_HASH })
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['rwa', 'open-orders'] })
  })

  it('keeps the order cancelling and checks again when the network fails', async () => {
    jest.useFakeTimers()
    cancelOrderMock.mockResolvedValue(TX_HASH)
    waitForReceiptMock
      .mockRejectedValueOnce(new Error('Rate limited'))
      .mockRejectedValueOnce(new Error('Rate limited'))
      .mockResolvedValue({ status: 'reverted' })
    const { result } = renderCancelOrder()

    await act(async () => {
      void result.current.cancel(ORDER, 'hard')
      await jest.advanceTimersByTimeAsync(9_000)
    })

    expect(waitForReceiptMock).toHaveBeenCalledTimes(2)
    expect(result.current.state).toEqual({ status: 'pending', type: 'hard', chainId: 1, txHash: TX_HASH })

    await act(() => jest.advanceTimersByTimeAsync(1_000))

    expect(result.current.state).toMatchObject({ status: 'failed' })
  })

  it.each([
    ['restores the cancel actions when the network does not know the transaction', true],
    ['stays cancelling while the transaction is still waiting to be mined', false],
  ])('%s after 10 minutes', async (_label, isUnknown) => {
    jest.useFakeTimers()
    cancelOrderMock.mockResolvedValue(TX_HASH)
    waitForReceiptMock.mockImplementation(
      ({ timeout }) => new Promise((_resolve, reject) => setTimeout(() => reject(new Error('Timed out')), timeout)),
    )
    if (isUnknown)
      getTransactionMock.mockRejectedValue(new TransactionNotFoundError({ hash: TX_HASH as `0x${string}` }))
    else getTransactionMock.mockResolvedValue({ hash: TX_HASH })
    const { result } = renderCancelOrder()

    await act(async () => {
      void result.current.cancel(ORDER, 'hard')
      await jest.advanceTimersByTimeAsync(9 * 60_000)
    })

    expect(result.current.state).toMatchObject({ status: 'pending' })

    await act(() => jest.advanceTimersByTimeAsync(2 * 60_000))

    expect(result.current.state?.status).toBe(isUnknown ? undefined : 'pending')
  })

  it('reports a reverted cancellation transaction', async () => {
    cancelOrderMock.mockResolvedValue(TX_HASH)
    waitForReceiptMock.mockResolvedValue({ status: 'reverted' })
    const { result } = renderCancelOrder()

    await act(() => result.current.cancel(ORDER, 'hard'))

    expect(result.current.state).toEqual({
      status: 'failed',
      type: 'hard',
      error: 'The cancellation transaction reverted',
    })
  })

  it('follows a sped-up cancellation transaction', async () => {
    const REPRICED_HASH = `0x${'cd'.repeat(32)}`
    let replace: () => void = () => undefined
    let confirm: (receipt: { status: string }) => void = () => undefined
    cancelOrderMock.mockResolvedValue(TX_HASH)
    waitForReceiptMock.mockImplementation(({ onReplaced }) => {
      replace = () => onReplaced({ reason: 'repriced', transaction: { hash: REPRICED_HASH } })

      return new Promise((resolve) => (confirm = resolve))
    })
    const { result } = renderCancelOrder()

    let cancelling: Promise<void> = Promise.resolve()
    await act(async () => {
      cancelling = result.current.cancel(ORDER, 'hard')
    })
    act(() => replace())

    expect(result.current.state).toEqual({ status: 'pending', type: 'hard', chainId: 1, txHash: REPRICED_HASH })

    await act(async () => {
      confirm({ status: 'success' })
      await cancelling
    })

    expect(result.current.state).toEqual({ status: 'pending', type: 'hard', chainId: 1, txHash: REPRICED_HASH })
  })

  it('keeps the order actionable when the user cancels the transaction in the wallet', async () => {
    cancelOrderMock.mockResolvedValue(TX_HASH)
    waitForReceiptMock.mockImplementation(async ({ onReplaced }) => {
      onReplaced({ reason: 'cancelled', transaction: { hash: `0x${'cd'.repeat(32)}` } })

      return { status: 'success' }
    })
    const { result, invalidateQueries } = renderCancelOrder()

    await act(() => result.current.cancel(ORDER, 'hard'))

    expect(result.current.state).toBe(undefined)
    expect(invalidateQueries).not.toHaveBeenCalled()
  })

  it('reports a cancellation transaction replaced by an unrelated one', async () => {
    cancelOrderMock.mockResolvedValue(TX_HASH)
    waitForReceiptMock.mockImplementation(async ({ onReplaced }) => {
      onReplaced({ reason: 'replaced', transaction: { hash: `0x${'cd'.repeat(32)}` } })

      return { status: 'success' }
    })
    const { result, invalidateQueries } = renderCancelOrder()

    await act(() => result.current.cancel(ORDER, 'hard'))

    expect(result.current.state).toEqual({
      status: 'failed',
      type: 'hard',
      error: 'The cancellation transaction was replaced',
    })
    expect(invalidateQueries).not.toHaveBeenCalled()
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
