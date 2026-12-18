import { maxUint32 } from 'viem'

import { isValidIntegerFactory } from '@cowprotocol/common-utils'
import { safeFromRawAmount, type Currency, type CurrencyAmount } from '@cowprotocol/currency'

export const isValidTwapPartCount = isValidIntegerFactory(2, Number(maxUint32))

export function getTwapTotalAmount<T extends Currency>(
  amountPerPart: CurrencyAmount<T>,
  partCount: number,
): CurrencyAmount<T> | undefined {
  if (!isValidTwapPartCount(partCount)) return undefined
  return safeFromRawAmount(amountPerPart.currency, amountPerPart.quotient * BigInt(partCount))
}
