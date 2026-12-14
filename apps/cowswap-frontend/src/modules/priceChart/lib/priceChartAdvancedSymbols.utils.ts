import { getCurrencyAddress } from '@cowprotocol/common-utils'
import { getAddressKey } from '@cowprotocol/cow-sdk'
import type { Currency } from '@cowprotocol/currency'

import { getChartAssets } from './priceChartCurrency.utils'

import {
  ADVANCED_CHART_EXCHANGE_NAME,
  ADVANCED_CHART_SUPPORTED_RESOLUTIONS,
  ADVANCED_CHART_SYMBOL_TYPE,
} from '../config/priceChartAdvanced.constants'

import type { ChartMetric, SupplyVariant } from './priceChart.types'
import type { LibrarySymbolInfo } from 'charting_library'

export interface ChartSymbol {
  metric: ChartMetric
  supplyVariant: SupplyVariant
  currency: Currency
  quoteCurrency?: Currency
  librarySymbolInfo: LibrarySymbolInfo
  ticker: string
}

const SERIES_VARIANTS = [
  { metric: 'price', supplyVariant: 'circulating' },
  { metric: 'marketCap', supplyVariant: 'circulating' },
  { metric: 'marketCap', supplyVariant: 'total' },
] as const

export function createChartSymbols(currencies: Currency[], showRatios = false): ChartSymbol[] {
  return getChartAssets(currencies, showRatios).flatMap(({ currency, quoteCurrency, label }) => {
    const quote = quoteCurrency ? getAddressKey(getCurrencyAddress(quoteCurrency)) : 'USD'
    const variants = quoteCurrency ? SERIES_VARIANTS.filter(({ metric }) => metric === 'price') : SERIES_VARIANTS
    return variants.map(({ metric, supplyVariant }) => {
      const ticker =
        `${currency.chainId}_${getAddressKey(getCurrencyAddress(currency))}_${quote}_${metric}_${supplyVariant}`.toUpperCase()
      const description = metric === 'price' ? label : `${label} Market Cap`

      return {
        currency,
        quoteCurrency,
        metric,
        supplyVariant,
        ticker,
        librarySymbolInfo: {
          data_status: 'streaming',
          description,
          exchange: ADVANCED_CHART_EXCHANGE_NAME,
          format: 'price',
          has_daily: true,
          has_intraday: true,
          has_weekly_and_monthly: true,
          listed_exchange: ADVANCED_CHART_EXCHANGE_NAME,
          minmov: 1,
          name: ticker,
          pricescale: metric === 'price' ? 1_000_000_000_000 : 1,
          session: '24x7',
          supported_resolutions: ADVANCED_CHART_SUPPORTED_RESOLUTIONS,
          ticker,
          timezone: 'Etc/UTC',
          type: ADVANCED_CHART_SYMBOL_TYPE,
          visible_plots_set: quoteCurrency ? 'ohlc' : 'ohlcv',
          volume_precision: 2,
        },
      }
    })
  })
}

export function findChartSymbol(symbols: ChartSymbol[], ticker: string): ChartSymbol | undefined {
  return symbols.find((symbol) => symbol.ticker === ticker.toUpperCase())
}
