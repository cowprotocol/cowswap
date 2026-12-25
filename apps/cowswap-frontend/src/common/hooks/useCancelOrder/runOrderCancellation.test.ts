import { SupportedChainId } from '@cowprotocol/cow-sdk'

import type { Order } from 'legacy/state/orders/actions'

import { runOrderCancellation } from './runOrderCancellation'

import { getSwapErrorMessage } from '../../utils/getSwapErrorMessage'

const order = { id: 'order-a' } as Order

describe('runOrderCancellation', () => {
  it('removes the cancelled order and dismisses the modal when the request still owns it', async () => {
    const cancelFn = jest.fn().mockResolvedValue(undefined)
    const setContext = jest.fn()
    const removeOrdersToCancel = jest.fn()
    const onDismiss = jest.fn()

    await runOrderCancellation({
      order,
      chainId: SupportedChainId.MAINNET,
      cancelFn,
      setContext,
      isCurrentRequest: () => true,
      removeOrdersToCancel,
      onDismiss,
    })

    expect(setContext).toHaveBeenCalledWith({
      isPendingSignature: true,
      error: null,
      attemptId: expect.any(Number),
    })
    expect(removeOrdersToCancel).toHaveBeenCalledWith(['order-a'])
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('asks whether the stored attempt id still owns the modal', async () => {
    const cancelFn = jest.fn().mockResolvedValue(undefined)
    const setContext = jest.fn()
    const isCurrentRequest = jest.fn(() => true)

    await runOrderCancellation({
      order,
      chainId: SupportedChainId.MAINNET,
      cancelFn,
      setContext,
      isCurrentRequest,
      removeOrdersToCancel: jest.fn(),
      onDismiss: jest.fn(),
    })

    expect(isCurrentRequest).toHaveBeenCalledWith(setContext.mock.calls[0][0].attemptId)
  })

  it('still removes the cancelled order when a newer modal is open, without dismissing it', async () => {
    let ownsModal = true
    const cancelFn = jest.fn(async () => {
      ownsModal = false
    })
    const setContext = jest.fn()
    const removeOrdersToCancel = jest.fn()
    const onDismiss = jest.fn()

    await runOrderCancellation({
      order,
      chainId: SupportedChainId.MAINNET,
      cancelFn,
      setContext,
      isCurrentRequest: () => ownsModal,
      removeOrdersToCancel,
      onDismiss,
    })

    expect(removeOrdersToCancel).toHaveBeenCalledWith(['order-a'])
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('writes the failure into the modal when the request still owns it', async () => {
    const err = new Error('rpc failed')
    const cancelFn = jest.fn().mockRejectedValue(err)
    const setContext = jest.fn()
    const removeOrdersToCancel = jest.fn()
    const onDismiss = jest.fn()

    await runOrderCancellation({
      order,
      chainId: SupportedChainId.MAINNET,
      cancelFn,
      setContext,
      isCurrentRequest: () => true,
      removeOrdersToCancel,
      onDismiss,
    })

    expect(setContext).toHaveBeenLastCalledWith({
      error: getSwapErrorMessage(err, SupportedChainId.MAINNET),
      isPendingSignature: false,
    })
    expect(onDismiss).not.toHaveBeenCalled()
    expect(removeOrdersToCancel).not.toHaveBeenCalled()
  })

  it('ignores a late failure after another order owns the modal', async () => {
    let ownsModal = true
    const cancelFn = jest.fn(async () => {
      ownsModal = false
      throw new Error('rpc failed')
    })
    const setContext = jest.fn()
    const removeOrdersToCancel = jest.fn()
    const onDismiss = jest.fn()

    await runOrderCancellation({
      order,
      chainId: SupportedChainId.MAINNET,
      cancelFn,
      setContext,
      isCurrentRequest: () => ownsModal,
      removeOrdersToCancel,
      onDismiss,
    })

    expect(setContext).toHaveBeenCalledTimes(1)
    expect(setContext).toHaveBeenCalledWith({
      isPendingSignature: true,
      error: null,
      attemptId: expect.any(Number),
    })
    expect(onDismiss).not.toHaveBeenCalled()
    expect(removeOrdersToCancel).not.toHaveBeenCalled()
  })
})
