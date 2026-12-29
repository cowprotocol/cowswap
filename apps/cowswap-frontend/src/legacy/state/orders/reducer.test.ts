import { USDC_MAINNET as USDC, USDT } from '@cowprotocol/common-const'
import { EnrichedOrder, SupportedChainId } from '@cowprotocol/cow-sdk'

import {
  addOrUpdateOrders,
  addPendingOrder,
  cancelOrdersBatch,
  expireOrdersBatch,
  fulfillOrdersBatch,
  invalidateAbandonedCreatingOrdersBatch,
  OrderStatus,
  requestOrderCancellation,
  resolvePresignBatch,
  updateOrder,
  rejectHiddenPresignOrder,
  preSignOrders,
  type SerializedOrder,
} from './actions'
import { generateOrder } from './mocks'
import reducer, { type OrdersState } from './reducer'

const CHAIN_ID = SupportedChainId.MAINNET
const sellToken = USDT
const buyToken = USDC

describe('orders reducer', () => {
  /*
     * isCancelling is a local-only flag - the CoW API has no knowledge of it.
     * It is set via requestOrderCancellation and must survive API refetches
     * until the order reaches a terminal state (cancelled, expired, fulfilled).

     * This is especially relevant for Safe wallets, where there is a gap between
     * signing the cancellation tx and executing it onchain. During that gap,
     * the API still sees the order as pending with isCancelling: false.
    */
  describe('isCancelling preservation', () => {
    /*
     * Reusable setup: place a Safe order and marks it as cancelling locally
     */
    function setupCancellingOrder(): { state: OrdersState; order: ReturnType<typeof generateOrder> } {
      // add pending order
      let state = reducer(undefined, { type: '@@INIT' })
      const order = generateOrder({ owner: '0x...', sellToken, buyToken })
      state = reducer(
        state,
        addPendingOrder({
          id: order.id,
          chainId: CHAIN_ID,
          order: order as unknown as SerializedOrder,
          isSafeWallet: true,
        }),
      )

      // user initiates cancellation
      state = reducer(state, requestOrderCancellation({ id: order.id, chainId: CHAIN_ID }))
      return { state, order }
    }

    it('normal case add pending order, isCancelling should be false', () => {
      let state = reducer(undefined, { type: '@@INIT' })
      const order = generateOrder({ owner: '0x...', sellToken, buyToken })
      state = reducer(
        state,
        addPendingOrder({
          id: order.id,
          chainId: CHAIN_ID,
          order: order as unknown as SerializedOrder,
          isSafeWallet: true,
        }),
      )
      expect(state[CHAIN_ID]?.pending[order.id]?.order.isCancelling).toBeUndefined()
    })

    it('add pending order then request cancellation on EOA, isCancelling should be preserved', () => {
      let state = reducer(undefined, { type: '@@INIT' })
      const order = generateOrder({ owner: '0x...', sellToken, buyToken })
      state = reducer(
        state,
        addPendingOrder({
          id: order.id,
          chainId: CHAIN_ID,
          order: order as unknown as SerializedOrder,
          isSafeWallet: false,
        }),
      )
      state = reducer(state, requestOrderCancellation({ id: order.id, chainId: CHAIN_ID }))
      const apiOrder: SerializedOrder = {
        ...(order as unknown as SerializedOrder),
        status: OrderStatus.PENDING,
        isCancelling: false, // API doesn't know about the cancellation yet
      }
      state = reducer(state, addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: false }))
      // isCancelling should still be true, but if the reducer doesn't preserve it, it will be overwritten to false by the API update
      expect(state[CHAIN_ID]?.pending[order.id]?.order.isCancelling).toBe(true)
    })

    it('add pending order then request cancellation on safe, isCancelling should be true', () => {
      const { state, order } = setupCancellingOrder()
      expect(state[CHAIN_ID]?.pending[order.id]?.order.isCancelling).toBe(true)
    })

    it('add pending order then request cancellation on safe, but API returns updated order, isCancelling should be preserved', () => {
      const { state: initialState, order } = setupCancellingOrder()
      let state = initialState
      const apiOrder: SerializedOrder = {
        ...(order as unknown as SerializedOrder),
        status: OrderStatus.PENDING,
        isCancelling: false, // API doesn't know about the cancellation yet
      }
      state = reducer(state, addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: true }))
      // isCancelling should still be true, but if the reducer doesn't preserve it, it will be overwritten to false by the API update
      expect(state[CHAIN_ID]?.pending[order.id]?.order.isCancelling).toBe(true)
    })

    it('order fully cancelled onchain via cancelOrdersBatch, should move to cancelled bucket and clear isCancelling', () => {
      const { state, order } = setupCancellingOrder()
      const finalState = reducer(state, cancelOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: true }))

      // order is removed from pending bucket
      expect(finalState[CHAIN_ID]?.pending[order.id]).toBeUndefined()
      // order is added to cancelled bucket with isCancelling cleared
      expect(finalState[CHAIN_ID]?.cancelled[order.id]).toBeDefined()
      const cancelledOrder = finalState[CHAIN_ID]?.cancelled[order.id]?.order
      // isCancelling should be cleared when order is fully cancelled onchain
      expect(cancelledOrder?.isCancelling).toBe(false)
      // status should be updated to cancelled
      expect(cancelledOrder?.status).toBe(OrderStatus.CANCELLED)
    })

    it('expireOrdersBatch clears isCancelling even when it was set', () => {
      const { state, order } = setupCancellingOrder()
      const finalState = reducer(state, expireOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: true }))
      // order is removed from pending bucket
      expect(finalState[CHAIN_ID]?.pending[order.id]).toBeUndefined()
      // order is added to expired bucket with isCancelling cleared
      expect(finalState[CHAIN_ID]?.expired[order.id]?.order.isCancelling).toBe(false)
    })

    it('fulfillOrdersBatch clears isCancelling even when it was set', () => {
      const { state, order } = setupCancellingOrder()
      const finalState = reducer(
        state,
        fulfillOrdersBatch({
          chainId: CHAIN_ID,
          orders: [{ uid: order.id } as unknown as EnrichedOrder],
          isSafeWallet: true,
        }),
      )
      // order is removed from pending bucket
      expect(finalState[CHAIN_ID]?.pending[order.id]).toBeUndefined()
      // order is added to fulfilled bucket with isCancelling cleared
      expect(finalState[CHAIN_ID]?.fulfilled[order.id]?.order.isCancelling).toBe(false)
    })

    it('does not let a later successful cancellation overwrite fulfillment', () => {
      const { state, order } = setupCancellingOrder()
      let next = reducer(
        state,
        fulfillOrdersBatch({
          chainId: CHAIN_ID,
          orders: [{ uid: order.id } as unknown as EnrichedOrder],
          isSafeWallet: true,
        }),
      )
      const fulfillmentTime = next[CHAIN_ID]?.fulfilled[order.id]?.order.fulfillmentTime
      next = reducer(next, cancelOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: true }))
      expect(next[CHAIN_ID]?.cancelled[order.id]).toBeUndefined()
      expect(next[CHAIN_ID]?.fulfilled[order.id]?.order).toMatchObject({
        status: OrderStatus.FULFILLED,
        isCancelling: false,
        fulfillmentTime,
      })
    })

    it('repairs persisted cancellation from API fulfillment', () => {
      const { state, order } = setupCancellingOrder()
      let next = reducer(state, cancelOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: true }))
      const apiAdditionalInfo = { uid: order.id, status: 'fulfilled', invalidated: true } as unknown as EnrichedOrder
      const apiOrder: SerializedOrder = {
        ...(order as unknown as SerializedOrder),
        status: OrderStatus.FULFILLED,
        isCancelling: false,
        apiAdditionalInfo,
      }
      next = reducer(next, addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: true }))
      const fulfilled = next[CHAIN_ID]?.fulfilled[order.id]?.order
      expect(next[CHAIN_ID]?.cancelled[order.id]).toBeUndefined()
      expect(fulfilled).toMatchObject({ status: OrderStatus.FULFILLED, isCancelling: false, apiAdditionalInfo })
      next = reducer(next, addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: true }))
      expect(next[CHAIN_ID]?.fulfilled[order.id]?.order).toMatchObject({
        status: OrderStatus.FULFILLED,
        isCancelling: false,
        apiAdditionalInfo,
      })
    })

    it.each([OrderStatus.PENDING, OrderStatus.CANCELLED])(
      'accepts a later API %s status after fulfillment',
      (status) => {
        const { state, order } = setupCancellingOrder()
        let next = reducer(
          state,
          fulfillOrdersBatch({
            chainId: CHAIN_ID,
            orders: [{ uid: order.id } as unknown as EnrichedOrder],
            isSafeWallet: true,
          }),
        )
        next = reducer(
          next,
          addOrUpdateOrders({
            chainId: CHAIN_ID,
            orders: [{ ...(order as unknown as SerializedOrder), status, isCancelling: false }],
            isSafeWallet: true,
          }),
        )
        expect(next[CHAIN_ID]?.fulfilled[order.id]).toBeUndefined()
        expect(next[CHAIN_ID]?.[status][order.id]?.order).toMatchObject({ status, isCancelling: false })
      },
    )

    it('addOrUpdateOrders for a brand new order uses API isCancelling as is', () => {
      let state = reducer(undefined, { type: '@@INIT' })
      const order = generateOrder({ owner: '0x...', sellToken, buyToken })
      const apiOrder: SerializedOrder = {
        ...(order as unknown as SerializedOrder),
        status: OrderStatus.PENDING,
        isCancelling: false,
      }
      state = reducer(state, addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: false }))
      // no existing state to preserve, so API value is used directly
      expect(state[CHAIN_ID]?.pending[order.id]?.order.isCancelling).toBe(false)
    })

    it('addOrUpdateOrders does not resurrect a cancelled order', () => {
      const { state, order } = setupCancellingOrder()
      // fully cancel the order onchain
      let finalState = reducer(state, cancelOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: true }))
      // api tries to re-add it as pending
      const apiOrder: SerializedOrder = {
        ...(order as unknown as SerializedOrder),
        status: OrderStatus.PENDING,
        isCancelling: false,
      }
      finalState = reducer(finalState, addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: true }))
      // order should still be in cancelled bucket, not moved back to pending
      expect(finalState[CHAIN_ID]?.cancelled[order.id]).toBeDefined()
      expect(finalState[CHAIN_ID]?.pending[order.id]).toBeUndefined()
    })
  })

  describe('invalidateAbandonedCreatingOrdersBatch', () => {
    function setupCreatingOrder(overrides: Partial<SerializedOrder> = {}): {
      state: OrdersState
      order: ReturnType<typeof generateOrder>
    } {
      let state = reducer(undefined, { type: '@@INIT' })
      const order = generateOrder({ owner: '0x...', sellToken, buyToken })
      state = reducer(
        state,
        addPendingOrder({
          id: order.id,
          chainId: CHAIN_ID,
          order: { ...(order as unknown as SerializedOrder), status: OrderStatus.CREATING, ...overrides },
          isSafeWallet: false,
        }),
      )

      return { state, order }
    }

    it('fails an unwatched creating order', () => {
      const { state, order } = setupCreatingOrder()

      const finalState = reducer(
        state,
        invalidateAbandonedCreatingOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }),
      )

      expect(finalState[CHAIN_ID]?.failed[order.id]).toBeDefined()
      expect(finalState[CHAIN_ID]?.creating[order.id]).toBeUndefined()
    })

    // OrdersFromApiUpdater writes order-book statuses independently between the 404 that collected
    // the id and this dispatch, so a rescued order must survive it.
    it('leaves an order that has since been indexed by the order book', () => {
      const { state, order } = setupCreatingOrder()
      const indexed: SerializedOrder = {
        ...(order as unknown as SerializedOrder),
        status: OrderStatus.PENDING,
      }
      let finalState = reducer(state, addOrUpdateOrders({ chainId: CHAIN_ID, orders: [indexed], isSafeWallet: false }))

      finalState = reducer(
        finalState,
        invalidateAbandonedCreatingOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }),
      )

      expect(finalState[CHAIN_ID]?.pending[order.id]).toBeDefined()
      expect(finalState[CHAIN_ID]?.failed[order.id]).toBeUndefined()
    })

    it('leaves a creating order whose creation transaction is being watched', () => {
      const { state, order } = setupCreatingOrder({ orderCreationHash: '0xtx' })

      const finalState = reducer(
        state,
        invalidateAbandonedCreatingOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }),
      )

      expect(finalState[CHAIN_ID]?.creating[order.id]).toBeDefined()
      expect(finalState[CHAIN_ID]?.failed[order.id]).toBeUndefined()
    })
  })
})

describe('EIP-5792 presign batches', () => {
  function setup(): { state: OrdersState; order: SerializedOrder } {
    const order = {
      ...generateOrder({ owner: '0x1111111111111111111111111111111111111111', sellToken, buyToken }),
      status: OrderStatus.PRESIGNATURE_PENDING,
      presignBatch: { id: 'batch-id', connectorId: 'wallet' },
    } as unknown as SerializedOrder
    const state = reducer(undefined, addPendingOrder({ chainId: CHAIN_ID, id: order.id, order, isSafeWallet: false }))
    return { state, order }
  }

  it.each(['success', 'failure'] as const)('reconciles %s and ignores a stale order-book status', (status) => {
    const { state, order } = setup()
    const result = reducer(
      state,
      resolvePresignBatch({ chainId: CHAIN_ID, orderId: order.id, batchId: 'batch-id', status }),
    )
    const bucket = status === 'success' ? 'pending' : 'failed'
    expect(result[CHAIN_ID]?.presignaturePending[order.id]).toBeUndefined()
    expect(result[CHAIN_ID]?.[bucket][order.id]?.order.presignBatch?.status).toBe(status)
    const refreshed = reducer(result, addOrUpdateOrders({ chainId: CHAIN_ID, orders: [order], isSafeWallet: false }))
    expect(refreshed[CHAIN_ID]?.[bucket][order.id]).toBeDefined()
    expect(refreshed[CHAIN_ID]?.presignaturePending[order.id]).toBeUndefined()
  })

  it.each([
    ['success', 'pending'],
    ['failure', 'failed'],
  ] as const)('repairs an order restored to signing with a saved %s outcome', (status, bucket) => {
    const { order } = setup()
    const restored = { ...order, presignBatch: { id: 'batch-id', connectorId: 'wallet', status } }
    const state = reducer(
      undefined,
      addPendingOrder({ chainId: CHAIN_ID, id: order.id, order: restored, isSafeWallet: false }),
    )
    const result = reducer(
      state,
      resolvePresignBatch({ chainId: CHAIN_ID, orderId: order.id, batchId: 'batch-id', status }),
    )
    expect(result[CHAIN_ID]?.presignaturePending[order.id]).toBeUndefined()
    expect(result[CHAIN_ID]?.[bucket][order.id]).toBeDefined()
  })

  it('ignores a mismatched batch ID and cannot revive an expired order', () => {
    const { state, order } = setup()
    const mismatch = reducer(
      state,
      resolvePresignBatch({ chainId: CHAIN_ID, orderId: order.id, batchId: 'old-id', status: 'success' }),
    )
    expect(mismatch).toBe(state)
    const expired = reducer(state, expireOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }))
    expect(
      reducer(
        expired,
        resolvePresignBatch({ chainId: CHAIN_ID, orderId: order.id, batchId: 'batch-id', status: 'success' }),
      ),
    ).toBe(expired)
  })

  it('records authoritative order-book confirmation without resetting the opening time', () => {
    const { state, order } = setup()
    const clock = jest.spyOn(Date, 'now').mockReturnValueOnce(1000).mockReturnValueOnce(2000)
    const resolved = reducer(
      state,
      resolvePresignBatch({ chainId: CHAIN_ID, orderId: order.id, batchId: 'batch-id', status: 'success' }),
    )
    const confirmed = reducer(resolved, preSignOrders({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }))
    expect(resolved[CHAIN_ID]?.pending[order.id]?.order.isPresignConfirmedByApi).toBeUndefined()
    expect(confirmed[CHAIN_ID]?.pending[order.id]?.order).toMatchObject({
      isPresignConfirmedByApi: true,
      presignBatch: { status: 'success' },
    })
    expect(resolved[CHAIN_ID]?.pending[order.id]?.order.openSince).toBe(1000)
    expect(confirmed[CHAIN_ID]?.pending[order.id]?.order.openSince).toBe(1000)
    clock.mockRestore()
  })

  it('remembers an order-book confirmation that arrives before the wallet returns the batch ID', () => {
    const { state, order } = setupHiddenPresign(true)
    const confirmed = reducer(state, preSignOrders({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }))
    const tracked = reducer(
      confirmed,
      updateOrder({
        chainId: CHAIN_ID,
        order: { id: order.id, presignBatch: { id: 'batch-id', connectorId: 'wallet' } },
        isSafeWallet: false,
      }),
    )
    expect(tracked[CHAIN_ID]?.pending[order.id]?.order).toMatchObject({
      isPresignConfirmedByApi: true,
      presignBatch: { id: 'batch-id' },
    })
  })

  it('does not revive an expired order after a stale presign response', () => {
    const { state, order } = setup()
    const expired = reducer(state, expireOrdersBatch({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }))
    const result = reducer(expired, preSignOrders({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }))
    expect(result[CHAIN_ID]?.expired[order.id]).toBeDefined()
    expect(result[CHAIN_ID]?.pending[order.id]).toBeUndefined()
  })

  it.each([OrderStatus.FULFILLED, OrderStatus.CANCELLED, OrderStatus.EXPIRED] as const)(
    'ignores stale presign confirmation after an independent order-book update to %s',
    (status) => {
      const { state, order } = setup()
      const resolved = reducer(
        state,
        resolvePresignBatch({ chainId: CHAIN_ID, orderId: order.id, batchId: 'batch-id', status: 'success' }),
      )
      const terminal = reducer(
        resolved,
        addOrUpdateOrders({ chainId: CHAIN_ID, orders: [{ ...order, status }], isSafeWallet: false }),
      )
      const afterStaleResponse = reducer(
        terminal,
        preSignOrders({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }),
      )
      expect(afterStaleResponse).toBe(terminal)
      expect(afterStaleResponse[CHAIN_ID]?.[status][order.id]?.order.status).toBe(status)
      expect(afterStaleResponse[CHAIN_ID]?.pending[order.id]).toBeUndefined()
    },
  )

  function setupHiddenPresign(isNonSafePresignBundle: boolean): { state: OrdersState; order: SerializedOrder } {
    const { order } = setup()
    const hidden = { ...order, isHidden: true, isNonSafePresignBundle, presignBatch: undefined }
    const state = reducer(
      undefined,
      addPendingOrder({ chainId: CHAIN_ID, id: order.id, order: hidden, isSafeWallet: false }),
    )
    return { state, order: hidden }
  }

  it.each([OrderStatus.PENDING, OrderStatus.FULFILLED] as const)(
    'recovers a rejected hidden order from an authoritative %s order-book response',
    (status) => {
      const { state, order } = setupHiddenPresign(false)
      const rejected = reducer(state, rejectHiddenPresignOrder({ chainId: CHAIN_ID, orderId: order.id }))
      const apiOrder = { ...order, isHidden: undefined, isNonSafePresignBundle: undefined, status }
      const confirmed = reducer(
        rejected,
        addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: false }),
      )
      expect(confirmed[CHAIN_ID]?.[status][order.id]?.order).toMatchObject({ status, isHidden: false })
      expect(confirmed[CHAIN_ID]?.[status][order.id]?.order.presignSubmissionRejected).toBeUndefined()
      expect(confirmed[CHAIN_ID]?.failed[order.id]).toBeUndefined()
      const stale = reducer(
        confirmed,
        addOrUpdateOrders({
          chainId: CHAIN_ID,
          orders: [{ ...apiOrder, status: OrderStatus.PRESIGNATURE_PENDING }],
          isSafeWallet: false,
        }),
      )
      expect(stale[CHAIN_ID]?.[status][order.id]?.order).toMatchObject({ status, isHidden: false })
      expect(stale[CHAIN_ID]?.presignaturePending[order.id]).toBeUndefined()
    },
  )

  it.each([OrderStatus.PENDING, OrderStatus.FULFILLED] as const)(
    'reveals an interrupted non-Safe bundle without a batch ID on a %s order-book response',
    (status) => {
      const { state, order } = setupHiddenPresign(true)
      const apiOrder = { ...order, isHidden: undefined, isNonSafePresignBundle: undefined, status }
      const confirmed = reducer(
        state,
        addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: false }),
      )
      expect(confirmed[CHAIN_ID]?.[status][order.id]?.order).toMatchObject({ status, isHidden: false })
      expect(confirmed[CHAIN_ID]?.[status][order.id]?.order.presignBatch).toBeUndefined()
      const stale = reducer(
        confirmed,
        addOrUpdateOrders({
          chainId: CHAIN_ID,
          orders: [{ ...apiOrder, status: OrderStatus.PRESIGNATURE_PENDING }],
          isSafeWallet: false,
        }),
      )
      expect(stale[CHAIN_ID]?.[status][order.id]?.order).toMatchObject({ status, isHidden: false })
      expect(stale[CHAIN_ID]?.presignaturePending[order.id]).toBeUndefined()
    },
  )

  it.each([true, false])('only reveals hidden non-Safe bundles when polling confirms a presign (%s)', (marked) => {
    const { state, order } = setupHiddenPresign(marked)
    const confirmed = reducer(state, preSignOrders({ chainId: CHAIN_ID, ids: [order.id], isSafeWallet: false }))
    expect(confirmed[CHAIN_ID]?.pending[order.id]?.order.isHidden).toBe(!marked)
    expect(confirmed[CHAIN_ID]?.pending[order.id]?.order.presignBatch).toBeUndefined()
  })

  it.each([true, false])('only reveals hidden non-Safe bundles when polling detects a fill (%s)', (marked) => {
    const { state, order } = setupHiddenPresign(marked)
    const confirmed = reducer(
      state,
      fulfillOrdersBatch({
        chainId: CHAIN_ID,
        orders: [{ uid: order.id } as unknown as EnrichedOrder],
        isSafeWallet: false,
      }),
    )
    expect(confirmed[CHAIN_ID]?.fulfilled[order.id]?.order.isHidden).toBe(!marked)
  })

  it.each([OrderStatus.PENDING, OrderStatus.FULFILLED] as const)(
    'preserves intentionally hidden orders in other flows on an API %s response',
    (status) => {
      const { state, order } = setupHiddenPresign(false)
      const apiOrder = { ...order, isHidden: undefined, isNonSafePresignBundle: undefined, status }
      const confirmed = reducer(
        state,
        addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: false }),
      )
      expect(confirmed[CHAIN_ID]?.[status][order.id]?.order.isHidden).toBe(true)
    },
  )

  it('fails only hidden orders without an accepted batch on rejection', () => {
    const { state, order } = setup()
    expect(reducer(state, rejectHiddenPresignOrder({ chainId: CHAIN_ID, orderId: order.id }))).toBe(state)
    const hidden = { ...order, isHidden: true, presignBatch: undefined }
    const waiting = reducer(
      undefined,
      addPendingOrder({ chainId: CHAIN_ID, id: order.id, order: hidden, isSafeWallet: false }),
    )
    const rejected = reducer(waiting, rejectHiddenPresignOrder({ chainId: CHAIN_ID, orderId: order.id }))
    expect(rejected[CHAIN_ID]?.failed[order.id]?.order.presignSubmissionRejected).toBe(true)
  })

  it('keeps a rejected hidden order out of active polling after an order-book refresh, but permits a new placement', () => {
    const { order } = setup()
    const hidden = { ...order, isHidden: true, presignBatch: undefined }
    const waiting = reducer(
      undefined,
      addPendingOrder({ chainId: CHAIN_ID, id: order.id, order: hidden, isSafeWallet: false }),
    )
    const rejected = reducer(waiting, rejectHiddenPresignOrder({ chainId: CHAIN_ID, orderId: order.id }))
    const apiOrder = { ...order, presignBatch: undefined, isHidden: undefined }
    const refresh = addOrUpdateOrders({ chainId: CHAIN_ID, orders: [apiOrder], isSafeWallet: false })
    const refreshed = reducer(rejected, refresh)
    expect(refreshed[CHAIN_ID]?.failed[order.id]?.order).toMatchObject({
      status: OrderStatus.FAILED,
      isHidden: true,
      presignSubmissionRejected: true,
    })
    expect(refreshed[CHAIN_ID]?.presignaturePending[order.id]).toBeUndefined()

    const filled = reducer(
      refreshed,
      addOrUpdateOrders({
        chainId: CHAIN_ID,
        orders: [{ ...apiOrder, status: OrderStatus.FULFILLED }],
        isSafeWallet: false,
      }),
    )
    expect(filled[CHAIN_ID]?.fulfilled[order.id]?.order.status).toBe(OrderStatus.FULFILLED)

    const retried = reducer(
      refreshed,
      addPendingOrder({ chainId: CHAIN_ID, id: order.id, order: { ...hidden }, isSafeWallet: false }),
    )
    const refreshedRetry = reducer(retried, refresh)
    expect(refreshedRetry[CHAIN_ID]?.failed[order.id]).toBeUndefined()
    expect(refreshedRetry[CHAIN_ID]?.presignaturePending[order.id]?.order.presignSubmissionRejected).toBeUndefined()
  })
})
