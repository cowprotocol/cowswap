import { getWrappedToken } from '@cowprotocol/common-utils'
import type { Currency } from '@cowprotocol/currency'

import { FALLBACK_TOKEN_SYMBOL } from '../config/priceChart.constants'

import type { ChartMetric, ChartPair } from './priceChart.types'

interface ChartAsset {
  currency: Currency
  quoteCurrency?: Currency
  label: string
}

export function currenciesMatch(currency: Currency, other: Currency): boolean {
  return getWrappedToken(currency).equals(getWrappedToken(other))
}

export function getChartAssets(currencies: Currency[], showRatios: boolean): ChartAsset[] {
  const assets: ChartAsset[] = currencies.map((currency) => ({
    currency,
    label: currency.symbol || FALLBACK_TOKEN_SYMBOL,
  }))
  const [sell, buy] = assets
  if (showRatios && buy) {
    assets.push(
      { currency: sell.currency, quoteCurrency: buy.currency, label: `${sell.label}/${buy.label}` },
      { currency: buy.currency, quoteCurrency: sell.currency, label: `${buy.label}/${sell.label}` },
    )
  }
  return assets
}

export function getChartQuote(
  sell: Currency | null,
  buy: Currency | null,
  pair: ChartPair,
  metric: ChartMetric,
  enabled: boolean,
): { showRatios: boolean; quoteCurrency?: Currency } {
  const showRatios = enabled && !!sell && !!buy && sell.chainId === buy.chainId && !currenciesMatch(sell, buy)
  if (showRatios && metric === 'price') {
    if (pair === 'sell-buy') return { showRatios, quoteCurrency: buy }
    if (pair === 'buy-sell') return { showRatios, quoteCurrency: sell }
  }
  return { showRatios }
}

export function getChartQuoteSymbol(quoteCurrency?: Currency): string | undefined {
  return quoteCurrency ? quoteCurrency.symbol || FALLBACK_TOKEN_SYMBOL : undefined
}

export function getPairInversion(base: Currency, quote: Currency, input: Currency, output: Currency): boolean | null {
  if (currenciesMatch(base, input) && currenciesMatch(quote, output)) return false
  if (currenciesMatch(base, output) && currenciesMatch(quote, input)) return true
  return null
}
