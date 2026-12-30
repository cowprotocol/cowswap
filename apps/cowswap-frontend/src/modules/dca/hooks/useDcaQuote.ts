import { useMemo } from 'react'

import { FractionUtils } from '@cowprotocol/common-utils'
import { type CurrencyAmount, type Fraction, Price, type Token, type Currency } from '@cowprotocol/currency'

import { useGetReceiveAmountInfo, type ReceiveAmountInfo } from 'modules/trade'
import { useTradeQuote } from 'modules/tradeQuote'
import { useUsdPrice } from 'modules/usdAmount'

export interface DcaQuote {
  quote: ReceiveAmountInfo | null
  marketRate: Fraction | undefined
  hasMatchingQuote: boolean
  sellUsd?: Fraction
  buyUsd?: Fraction
}

export function useDcaQuote(
  partSellAmount: CurrencyAmount<Token> | undefined,
  sellToken: Token | undefined,
  buyToken: Token | undefined,
): DcaQuote {
  const { hasParamsChanged, isQuoteOutdated, error } = useTradeQuote()
  const amounts = useGetReceiveAmountInfo()
  const quote = hasParamsChanged || isQuoteOutdated || error ? null : amounts
  const quotedRate = useMemo(
    () => getQuotedMarketRate(quote?.beforeAllFees, partSellAmount, buyToken),
    [quote, partSellAmount, buyToken],
  )
  const sellUsd = useTokenUsdRate(sellToken)
  const buyUsd = useTokenUsdRate(buyToken)
  const marketRate = useMemo(() => (sellUsd && buyUsd ? sellUsd.divide(buyUsd) : undefined), [sellUsd, buyUsd])
  return useMemo(
    () => ({
      quote,
      sellUsd,
      buyUsd,
      marketRate: marketRate ?? quotedRate,
      hasMatchingQuote: !!quotedRate && !!quote?.isSell,
    }),
    [sellUsd, buyUsd, marketRate, quote, quotedRate],
  )
}

function getQuotedMarketRate(
  amounts: { sellAmount: CurrencyAmount<Currency>; buyAmount: CurrencyAmount<Currency> } | undefined,
  partSellAmount: CurrencyAmount<Token> | undefined,
  buyToken: Token | undefined,
): Fraction | undefined {
  if (!amounts || !partSellAmount || !buyToken) return undefined
  const { sellAmount, buyAmount } = amounts
  if (!sellAmount.currency.equals(partSellAmount.currency) || !buyAmount.currency.equals(buyToken)) return undefined
  if (!sellAmount.equalTo(partSellAmount) || !sellAmount.greaterThan(0n) || !buyAmount.greaterThan(0n)) return undefined
  const price = new Price({ baseAmount: sellAmount, quoteAmount: buyAmount })
  return FractionUtils.fromPrice(price)
}

function useTokenUsdRate(token: Token | undefined): Fraction | undefined {
  const price = useUsdPrice(token)?.price
  return useMemo(() => (price?.greaterThan(0) ? FractionUtils.fromPrice(price) : undefined), [price])
}
