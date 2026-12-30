import { useAtomValue } from 'jotai'

import type { Currency } from '@cowprotocol/currency'

import { getChartQuote } from '../lib/priceChartCurrency.utils'
import { priceChartMetricAtom } from '../state/priceChartMetricAtom'
import { priceChartPairAtom, priceChartShowRatiosAtom } from '../state/priceChartPairAtom'

export function usePriceChartQuote(
  inputCurrency: Currency | null,
  outputCurrency: Currency | null,
): ReturnType<typeof getChartQuote> {
  const pair = useAtomValue(priceChartPairAtom)
  const metric = useAtomValue(priceChartMetricAtom)
  const enabled = useAtomValue(priceChartShowRatiosAtom)

  return getChartQuote(inputCurrency, outputCurrency, pair, metric, enabled)
}
