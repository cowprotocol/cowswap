import { USDC } from '@cowprotocol/common-const'
import { isSellOrder } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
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
    return CurrencyAmount.fromFractionalAmount(currency, fee.token.numerator, fee.token.denominator)
  } catch {
    return undefined
  }
}

export function toWaitAndSaveVolumeFeeFiatAmount(
  order: Pick<Order, 'inputToken' | 'waitAndSaveVolumeFee'> | undefined,
): CurrencyAmount<Currency> | undefined {
  const fee = order?.waitAndSaveVolumeFee
  if (!order || !isWaitAndSaveVolumeFee(fee) || !fee.fiat) return undefined

  const usdc = USDC[order.inputToken.chainId as SupportedChainId]
  if (!usdc) return undefined

  try {
    return CurrencyAmount.fromFractionalAmount(usdc, fee.fiat.numerator, fee.fiat.denominator)
  } catch {
    return undefined
  }
}
