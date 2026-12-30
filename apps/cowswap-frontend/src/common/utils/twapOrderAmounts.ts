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

export function matchesPartQuote(
  { sellAmount, buyAmount }: { sellAmount: CurrencyAmount<Currency>; buyAmount: CurrencyAmount<Currency> },
  partSellAmount: CurrencyAmount<Currency>,
  buyToken: Currency,
): boolean {
  return (
    sellAmount.currency.equals(partSellAmount.currency) &&
    sellAmount.equalTo(partSellAmount) &&
    buyAmount.currency.equals(buyToken) &&
    buyAmount.greaterThan(0n)
  )
}
