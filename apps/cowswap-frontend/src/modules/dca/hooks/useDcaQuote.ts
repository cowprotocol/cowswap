import { useMemo } from 'react'

import { FractionUtils } from '@cowprotocol/common-utils'
import { type CurrencyAmount, type Fraction, Price, type Token } from '@cowprotocol/currency'

import { useGetReceiveAmountInfo, type ReceiveAmountInfo } from 'modules/trade'
import { useTradeQuote } from 'modules/tradeQuote'
import { useUsdPrice } from 'modules/usdAmount'

import { matchesPartQuote } from 'common/utils/twapOrderAmounts'

export interface DcaQuote {
  quote: ReceiveAmountInfo | null
  buyPerSell?: Fraction
  hasMatchingQuote: boolean
  sellTokenUsdPrice?: Fraction
  buyTokenUsdPrice?: Fraction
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
  const sellTokenUsdPrice = useTokenUsdRate(sellToken)
  const buyTokenUsdPrice = useTokenUsdRate(buyToken)
  const buyPerSell = useMemo(
    () => (sellTokenUsdPrice && buyTokenUsdPrice ? sellTokenUsdPrice.divide(buyTokenUsdPrice) : undefined),
    [sellTokenUsdPrice, buyTokenUsdPrice],
  )
  return useMemo(
    () => ({
      quote,
      sellTokenUsdPrice,
      buyTokenUsdPrice,
      buyPerSell: buyPerSell ?? quotedRate,
      hasMatchingQuote: !!quotedRate && !!quote?.isSell,
    }),
    [sellTokenUsdPrice, buyTokenUsdPrice, buyPerSell, quote, quotedRate],
  )
}

function getQuotedMarketRate(
  amounts: ReceiveAmountInfo['beforeAllFees'] | undefined,
  partSellAmount: CurrencyAmount<Token> | undefined,
  buyToken: Token | undefined,
): Fraction | undefined {
  if (!amounts || !partSellAmount || !buyToken) return undefined
  const { sellAmount, buyAmount } = amounts
  if (!sellAmount.greaterThan(0n) || !matchesPartQuote(amounts, partSellAmount, buyToken)) return undefined
  const price = new Price({ baseAmount: sellAmount, quoteAmount: buyAmount })
  return FractionUtils.fromPrice(price)
}

function useTokenUsdRate(token: Token | undefined): Fraction | undefined {
  const price = useUsdPrice(token)?.price
  return useMemo(() => (price?.greaterThan(0) ? FractionUtils.fromPrice(price) : undefined), [price])
}
