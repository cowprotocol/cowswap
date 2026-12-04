import { getCurrencyAddress, isFractionFalsy } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

export interface WaitAndSaveFeeLoadingParams {
  inputCurrencyAmount: CurrencyAmount<Currency> | null | undefined
  outputCurrencyAmount: CurrencyAmount<Currency> | null | undefined
  inputCurrency: Currency | null | undefined
  outputCurrency: Currency | null | undefined
  quoteSellCurrency: Currency | undefined
  quoteBuyCurrency: Currency | undefined
  quoteInFlight: boolean
  hasQuoteError: boolean
}

export function isWaitAndSaveFeeLoading({
  inputCurrencyAmount,
  outputCurrencyAmount,
  inputCurrency,
  outputCurrency,
  quoteSellCurrency,
  quoteBuyCurrency,
  quoteInFlight,
  hasQuoteError,
}: WaitAndSaveFeeLoadingParams): boolean {
  // Exact-sell / exact-buy leave the opposite amount empty until the first quote settles.
  const expectsQuote =
    Boolean(outputCurrency) && (!isFractionFalsy(inputCurrencyAmount) || !isFractionFalsy(outputCurrencyAmount))

  if (!expectsQuote) return false

  // A failed quote also leaves the derived amount empty; do not keep the placeholder up.
  if (hasQuoteError && !quoteInFlight) return false

  const quoteMatchesTrade = currenciesMatchTrade(quoteSellCurrency, quoteBuyCurrency, inputCurrency, outputCurrency)

  // A token change clears the quote a frame before the next fetch is marked loading.
  return !quoteMatchesTrade || quoteInFlight
}

function currenciesMatchTrade(
  sell: Currency | undefined,
  buy: Currency | undefined,
  input: Currency | null | undefined,
  output: Currency | null | undefined,
): boolean {
  if (!sell || !buy || !input || !output) return false
  if (sell.chainId !== input.chainId || buy.chainId !== output.chainId) return false

  return (
    areAddressesEqual(getCurrencyAddress(sell), getCurrencyAddress(input)) &&
    areAddressesEqual(getCurrencyAddress(buy), getCurrencyAddress(output))
  )
}
