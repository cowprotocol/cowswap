import { STABLECOINS, USD_STABLECOINS } from '@cowprotocol/common-const'
import { isSupportedChainId } from '@cowprotocol/common-utils'
import { getAddressKey } from '@cowprotocol/cow-sdk'
import { Fraction, safeFromRawAmount, type CurrencyAmount, type Token } from '@cowprotocol/currency'

import type { DcaCadenceKey } from './dcaSchedule.utils'

export function formatSliderPercent(percent: number): string {
  return `${percent < 0 ? '-' : '+'}${Math.round(Math.abs(percent))}%`
}

export function getDcaDefaultLimit(side: 'cap' | 'floor', cadence: DcaCadenceKey, numOfParts: number): number {
  if (side === 'cap' && cadence === 'every30days' && numOfParts === 3) return 100
  if (side === 'floor' && cadence === 'every1day') return 30
  return 50
}

/** Price is expressed in whole tokens. A cap is sell/buy, and a floor is buy/sell. */
export function getDcaMinPartLimit(
  partSellAmount: CurrencyAmount<Token>,
  buyToken: Token,
  limit: { side: 'cap' | 'floor'; price: Fraction },
): CurrencyAmount<Token> | undefined {
  const { price, side } = limit
  if (price.numerator <= 0n || price.denominator <= 0n || !partSellAmount.greaterThan(0n)) return undefined

  const sell = new Fraction(partSellAmount.numerator, partSellAmount.denominator * partSellAmount.decimalScale)
  const buy = side === 'cap' ? sell.divide(price) : sell.multiply(price)
  const atoms = buy.multiply(10n ** BigInt(buyToken.decimals))
  const minimum = (atoms.numerator + atoms.denominator - 1n) / atoms.denominator

  return safeFromRawAmount(buyToken, minimum)
}

export function getDcaPriceSide(sell?: Token, buy?: Token, buyPerSell?: Fraction): 'cap' | 'floor' {
  if (!sell || !buy || !isSupportedChainId(sell.chainId)) return 'cap'
  const stablecoins = STABLECOINS[sell.chainId]
  if (stablecoins.has(getAddressKey(sell.address))) return 'cap'
  if (stablecoins.has(getAddressKey(buy.address))) return 'floor'
  return buyPerSell?.greaterThan(1) ? 'floor' : 'cap'
}

export function isUsdStablecoin(token?: Token): boolean {
  return (
    !!token && isSupportedChainId(token.chainId) && USD_STABLECOINS[token.chainId].has(getAddressKey(token.address))
  )
}

export function looksLikeDollarPrice(
  price: Fraction | undefined,
  marketPrice: Fraction | undefined,
  usdRate: Fraction,
): boolean {
  if (!price?.greaterThan(0) || !marketPrice?.greaterThan(0) || !usdRate.greaterThan(0)) return false

  const tokenRatio = price.divide(marketPrice)
  const tokenDistance = marketDistance(tokenRatio)
  return tokenDistance.greaterThan(2) && marketDistance(tokenRatio.divide(usdRate)).lessThan(tokenDistance)
}

export function parseDcaPrice(value: string): Fraction | undefined {
  if (value.length > 100 || !/^\d*\.?\d+$/.test(value)) return undefined
  const [whole, fraction = ''] = value.split('.')
  return new Fraction(BigInt(whole + fraction), 10n ** BigInt(fraction.length))
}

function marketDistance(ratio: Fraction): Fraction {
  return ratio.lessThan(1) ? ratio.invert() : ratio
}
