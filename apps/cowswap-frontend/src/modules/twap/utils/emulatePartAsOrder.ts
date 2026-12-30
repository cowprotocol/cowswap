import { EnrichedOrder, getAddressKey, OrderClass, OrderStatus, SigningScheme } from '@cowprotocol/cow-sdk'

import { getTwapPartStartTime } from 'common/utils/getTwapPartStartTime.utils'

import { TwapPartOrderItem } from '../state/twapPartOrdersAtom'
import { TwapOrderItem, TwapOrderStatus } from '../types'

export function emulatePartAsOrder(
  item: TwapPartOrderItem,
  parent: TwapOrderItem,
): Omit<EnrichedOrder, 'settlementContract'> {
  const creationDate = new Date(getTwapPartStartTime(item.order.validTo, parent.order) * 1000)
  const isCancelling = parent.status === TwapOrderStatus.Cancelling

  return {
    ...item.order,
    creationDate: creationDate.toISOString(),
    class: OrderClass.LIMIT,
    status: getOrderStatus(parent),
    owner: getAddressKey(parent.safeAddress),
    uid: item.uid,
    signingScheme: SigningScheme.EIP1271,
    signature: '',
    appData: parent.order.appData,
    totalFee: '0',
    feeAmount: '0',
    executedSellAmount: '0',
    executedSellAmountBeforeFees: '0',
    executedBuyAmount: '0',
    executedFeeAmount: '0',
    invalidated: isCancelling,
  }
}

function getOrderStatus(parent: TwapOrderItem): OrderStatus {
  if (parent.status === TwapOrderStatus.Fulfilled) return OrderStatus.FULFILLED
  if (parent.status === TwapOrderStatus.Expired || parent.status === TwapOrderStatus.PartiallyFilled)
    return OrderStatus.EXPIRED
  if (parent.status === TwapOrderStatus.Cancelled) return OrderStatus.CANCELLED

  return OrderStatus.OPEN
}
