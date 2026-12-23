import { EnrichedOrder, SupportedChainId } from '@cowprotocol/cow-sdk'

import { OrderStatus, SerializedOrder } from 'legacy/state/orders/actions'
import { PresignOrdersCallback } from 'legacy/state/orders/hooks'

// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { emitPresignedOrderEvent } from 'modules/orders'

import type { useGetSerializedBridgeOrder } from 'entities/bridgeOrders'

interface HandlePresignedParams {
  presigned: EnrichedOrder[]
  getCurrentOrder(orderId: string): SerializedOrder | undefined
  getSerializedBridgeOrder: ReturnType<typeof useGetSerializedBridgeOrder>
  chainId: SupportedChainId
  account: string
  isSafeWallet: boolean
  presignOrders: PresignOrdersCallback
}

export function handlePresignedOrders({
  presigned,
  getCurrentOrder,
  getSerializedBridgeOrder,
  chainId,
  account,
  isSafeWallet,
  presignOrders,
}: HandlePresignedParams): void {
  const newlyPreSignedOrders = presigned.filter(({ uid }) => isAwaitingPresignConfirmation(getCurrentOrder(uid)))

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

function isAwaitingPresignConfirmation(order: SerializedOrder | undefined): boolean {
  if (order?.status === OrderStatus.PRESIGNATURE_PENDING) return true

  return order?.status === OrderStatus.PENDING && !!order.presignBatch && !order.isPresignConfirmedByApi
}
