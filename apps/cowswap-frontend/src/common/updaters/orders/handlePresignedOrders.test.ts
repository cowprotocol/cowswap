import { EnrichedOrder, SupportedChainId } from '@cowprotocol/cow-sdk'

import { OrderStatus, type SerializedOrder } from 'legacy/state/orders/actions'

import { emitPresignedOrderEvent } from 'modules/orders'

import { handlePresignedOrders } from './handlePresignedOrders'

jest.mock('modules/orders', () => ({ emitPresignedOrderEvent: jest.fn() }))

const chainId = SupportedChainId.MAINNET
const apiOrder = { uid: '0xorder' } as EnrichedOrder
const bundle = {
  isNonSafePresignBundle: true,
  presignBatch: { id: 'batch-id', connectorId: 'wallet', status: 'success' },
} as const
const presignOrders = jest.fn()

function handle(
  currentOrder: Partial<SerializedOrder> | undefined,
  statusAtPollStart: OrderStatus = OrderStatus.PENDING,
): void {
  handlePresignedOrders({
    presigned: [apiOrder],
    polledOrders: [{ id: '0xorder', status: statusAtPollStart }],
    getCurrentOrder: () => currentOrder as SerializedOrder | undefined,
    getSerializedBridgeOrder: () => undefined,
    chainId,
    account: '0x1111111111111111111111111111111111111111',
    isSafeWallet: false,
    presignOrders,
  })
}

describe('handlePresignedOrders', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it.each([
    ['an order waiting for its presignature', { status: OrderStatus.PRESIGNATURE_PENDING }, undefined],
    ['a wallet-confirmed bundle on its first API confirmation', { status: OrderStatus.PENDING, ...bundle }, undefined],
    [
      'a bundle without a saved batch ID that another updater opened before the poll',
      { status: OrderStatus.PENDING, isNonSafePresignBundle: true },
      undefined,
    ],
    [
      'a Safe order opened by another updater during the poll',
      { status: OrderStatus.PENDING, presignGnosisSafeTxHash: '0xsafe' },
      OrderStatus.PRESIGNATURE_PENDING,
    ],
  ])('confirms and notifies for %s', (_name, order, statusAtPollStart) => {
    handle(order, statusAtPollStart)

    expect(presignOrders).toHaveBeenCalledWith({ ids: ['0xorder'], chainId, isSafeWallet: false })
    expect(emitPresignedOrderEvent).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['fulfilled', { status: OrderStatus.FULFILLED, ...bundle }],
    ['cancelled', { status: OrderStatus.CANCELLED, ...bundle }],
    ['expired', { status: OrderStatus.EXPIRED, ...bundle }],
    ['failed', { status: OrderStatus.FAILED, ...bundle }],
    ['already confirmed', { status: OrderStatus.PENDING, ...bundle, isPresignConfirmedByApi: true }],
    ['not a bundle', { status: OrderStatus.PENDING }],
    ['a Safe order open since before the poll', { status: OrderStatus.PENDING, presignGnosisSafeTxHash: '0xsafe' }],
    ['no longer stored', undefined],
  ])('does nothing when the current order is %s', (_name, order) => {
    handle(order)

    expect(presignOrders).not.toHaveBeenCalled()
    expect(emitPresignedOrderEvent).not.toHaveBeenCalled()
  })

  it('does not notify again when the order was confirmed during the poll', () => {
    handle({ status: OrderStatus.PENDING, isPresignConfirmedByApi: true }, OrderStatus.PRESIGNATURE_PENDING)

    expect(presignOrders).not.toHaveBeenCalled()
    expect(emitPresignedOrderEvent).not.toHaveBeenCalled()
  })
})
