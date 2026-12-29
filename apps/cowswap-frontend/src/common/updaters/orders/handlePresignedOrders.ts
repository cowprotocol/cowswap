import { EnrichedOrder, SupportedChainId } from '@cowprotocol/cow-sdk'

import { type Order, OrderStatus, type SerializedOrder } from 'legacy/state/orders/actions'
import type { PresignOrdersCallback } from 'legacy/state/orders/hooks'

// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { emitPresignedOrderEvent } from 'modules/orders'

import type { useGetSerializedBridgeOrder } from 'entities/bridgeOrders'

interface HandlePresignedParams {
  presigned: EnrichedOrder[]
  // Orders as they were when the poll started
  polledOrders: Pick<Order, 'id' | 'status'>[]
  getCurrentOrder(orderId: string): SerializedOrder | undefined
  getSerializedBridgeOrder: ReturnType<typeof useGetSerializedBridgeOrder>
  chainId: SupportedChainId
  account: string
  isSafeWallet: boolean
  presignOrders: PresignOrdersCallback
}

export function handlePresignedOrders({
  presigned,
  polledOrders,
  getCurrentOrder,
  getSerializedBridgeOrder,
  chainId,
  account,
  isSafeWallet,
  presignOrders,
}: HandlePresignedParams): void {
  const signingOrderIds = new Set(
    polledOrders.filter(({ status }) => status === OrderStatus.PRESIGNATURE_PENDING).map(({ id }) => id),
  )
  const newlyPreSignedOrders = presigned.filter(({ uid }) =>
    isAwaitingPresignConfirmation(getCurrentOrder(uid), signingOrderIds.has(uid)),
  )

  if (newlyPreSignedOrders.length === 0) {
    return
  }

  presignOrders({
    ids: newlyPreSignedOrders.map((order) => order.uid),
    chainId,
    isSafeWallet,
  })

  newlyPreSignedOrders.forEach((order) => {
    const bridgeOrder = getSerializedBridgeOrder(chainId, order.uid, account)

    emitPresignedOrderEvent({ chainId, order, bridgeOrder })
  })
}

function isAwaitingPresignConfirmation(order: SerializedOrder | undefined, wasSigning: boolean): boolean {
  if (order?.status === OrderStatus.PRESIGNATURE_PENDING) return true

  // Another updater can open the order before this one sees the presignature
  return (
    order?.status === OrderStatus.PENDING &&
    (wasSigning || !!order.isNonSafePresignBundle) &&
    !order.isPresignConfirmedByApi
  )
}
