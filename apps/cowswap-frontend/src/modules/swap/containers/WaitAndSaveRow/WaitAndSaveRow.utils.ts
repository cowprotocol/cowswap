import { getWrappedToken, isFractionFalsy } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { TradeFormValidation } from 'modules/tradeFormValidation'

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

let feePlaceholderBlockedValidations: ReadonlySet<TradeFormValidation> | undefined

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

export function isWaitAndSaveFeePlaceholderBlocked(validations: readonly TradeFormValidation[] | null): boolean {
  if (!validations?.length) return false

  const blocked = getFeePlaceholderBlockedValidations()
  return validations.some((validation) => blocked.has(validation))
}

// A native asset is quoted as its wrapped token, and the response may echo either address.
function currenciesMatch(quoteCurrency: Currency, tradeCurrency: Currency): boolean {
  return (
    quoteCurrency.chainId === tradeCurrency.chainId &&
    areAddressesEqual(getWrappedToken(quoteCurrency).address, getWrappedToken(tradeCurrency).address)
  )
}

function currenciesMatchTrade(
  sell: Currency | undefined,
  buy: Currency | undefined,
  input: Currency | null | undefined,
  output: Currency | null | undefined,
): boolean {
  if (!sell || !buy || !input || !output) return false

  return currenciesMatch(sell, input) && currenciesMatch(buy, output)
}

function getFeePlaceholderBlockedValidations(): ReadonlySet<TradeFormValidation> {
  // The trade-form barrel is still initializing when this module is first imported.
  feePlaceholderBlockedValidations ??= new Set([
    TradeFormValidation.BrowserOffline,
    TradeFormValidation.CurrencyNotSupported,
    TradeFormValidation.CustomTokenError,
    TradeFormValidation.NetworkNotSupported,
    TradeFormValidation.QuoteErrors,
    TradeFormValidation.RestrictedForCountry,
    TradeFormValidation.WidgetConstrainedTokenPair,
    TradeFormValidation.XstockMinimumTradeSize,
  ])

  return feePlaceholderBlockedValidations
}
