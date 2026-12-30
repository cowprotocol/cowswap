import { isHex, size } from 'viem'

import { OrderStatus, type SupportedChainId } from '@cowprotocol/cow-sdk'

import { orderBookApi, programmaticOrderApi } from '@/shared/api'

const ORDER_UID_BYTES = 56
const CLOSED_STATUSES: readonly OrderStatus[] = [OrderStatus.FULFILLED, OrderStatus.CANCELLED, OrderStatus.EXPIRED]

export async function isOrderClosed(uid: string, chainId: SupportedChainId): Promise<boolean> {
  try {
    if (isHex(uid) && size(uid) === ORDER_UID_BYTES) {
      const { status } = await orderBookApi.getOrder(uid, { chainId })

      return CLOSED_STATUSES.includes(status)
    }

    const twap = await programmaticOrderApi.getTwapOrder({ eventId: uid, chainId })

    return !!twap && twap.status !== 'open'
  } catch {
    return false
  }
}
