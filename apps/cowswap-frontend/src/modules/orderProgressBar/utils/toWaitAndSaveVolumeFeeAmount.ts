import { isSellOrder } from '@cowprotocol/common-utils'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import type { Order } from 'legacy/state/orders/actions'
import { isWaitAndSaveVolumeFee } from 'legacy/utils/waitAndSaveVolumeFee'

export function toWaitAndSaveVolumeFeeAmount(
  order: Pick<Order, 'inputToken' | 'kind' | 'outputToken' | 'waitAndSaveVolumeFee'> | undefined,
): CurrencyAmount<Currency> | undefined {
  const fee = order?.waitAndSaveVolumeFee
  if (!order || !isWaitAndSaveVolumeFee(fee)) return undefined

  const currency = isSellOrder(order.kind) ? order.outputToken : order.inputToken

  try {
    return CurrencyAmount.fromFractionalAmount(currency, fee.numerator, fee.denominator)
  } catch {
    return undefined
  }
}
