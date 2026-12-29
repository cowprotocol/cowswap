import { FractionUtils } from '@cowprotocol/common-utils'
import { type CurrencyAmount, type Fraction, Price, type Token, type Currency } from '@cowprotocol/currency'

import { useGetReceiveAmountInfo, type ReceiveAmountInfo } from 'modules/trade'
import { useTradeQuote } from 'modules/tradeQuote'
import { useUsdPrice } from 'modules/usdAmount'

export function useDcaQuote(
  sellPerTrade: CurrencyAmount<Token> | undefined,
  sellToken: Token | undefined,
  buyToken: Token | undefined,
): {
  quote: ReceiveAmountInfo | null
  marketRate: Fraction | undefined
  hasMatchingQuote: boolean
} {
  const { hasParamsChanged, isQuoteOutdated, error } = useTradeQuote()
  const amounts = useGetReceiveAmountInfo()
  const quote = hasParamsChanged || isQuoteOutdated || error ? null : amounts
  const quotedRate = getQuotedMarketRate(quote?.beforeAllFees, sellPerTrade, buyToken)
  const marketRate = useDcaMarketRate(sellToken, buyToken) ?? quotedRate
  return { quote, marketRate, hasMatchingQuote: !!quotedRate && !!quote?.isSell }
}

function getQuotedMarketRate(
  amounts: { sellAmount: CurrencyAmount<Currency>; buyAmount: CurrencyAmount<Currency> } | undefined,
  sellPerTrade: CurrencyAmount<Token> | undefined,
  buyToken: Token | undefined,
): Fraction | undefined {
  if (!amounts || !sellPerTrade || !buyToken) return undefined
  const { sellAmount, buyAmount } = amounts
  if (!sellAmount.currency.equals(sellPerTrade.currency) || !buyAmount.currency.equals(buyToken)) return undefined
  if (!sellAmount.equalTo(sellPerTrade) || !sellAmount.greaterThan(0n) || !buyAmount.greaterThan(0n)) return undefined
  const price = new Price({ baseAmount: sellAmount, quoteAmount: buyAmount })
  return FractionUtils.fromPrice(price)
}

function useDcaMarketRate(sellToken: Token | undefined, buyToken: Token | undefined): Fraction | undefined {
  const sellUsdPrice = useUsdPrice(sellToken)?.price
  const buyUsdPrice = useUsdPrice(buyToken)?.price
  if (!sellUsdPrice?.greaterThan(0) || !buyUsdPrice?.greaterThan(0)) return undefined

  return FractionUtils.fromPrice(sellUsdPrice).divide(FractionUtils.fromPrice(buyUsdPrice))
}
