import { Fraction, safeFromRawAmount, type CurrencyAmount, type Token } from '@cowprotocol/currency'

/** Price is expressed in whole tokens. A cap is sell/buy, and a floor is buy/sell. */
export function getDcaMinimumPerTrade(
  sellPerTrade: CurrencyAmount<Token>,
  buyToken: Token,
  limit: { side: 'cap' | 'floor'; price: Fraction },
): CurrencyAmount<Token> | undefined {
  const { price, side } = limit
  if (price.numerator <= 0n || price.denominator <= 0n || !sellPerTrade.greaterThan(0n)) return undefined

  const sell = new Fraction(sellPerTrade.numerator, sellPerTrade.denominator * sellPerTrade.decimalScale)
  const buy = side === 'cap' ? sell.divide(price) : sell.multiply(price)
  const atoms = buy.multiply(10n ** BigInt(buyToken.decimals))
  const minimum = (atoms.numerator + atoms.denominator - 1n) / atoms.denominator

  return safeFromRawAmount(buyToken, minimum)
}
