import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { getWrappedToken } from '@cowprotocol/common-utils'
import { getAddressKey } from '@cowprotocol/cow-sdk'
import type { Currency } from '@cowprotocol/currency'

import { loadPriceChartHistory, toPriceRatioBars } from './loadPriceChartHistory'

import type { Candle, CandleInterval } from './priceChart.types'

export async function fetchPriceChartBars(
  queryClient: QueryClient,
  { currency, quoteCurrency }: { currency: Currency; quoteCurrency?: Currency },
  from: number,
  to: number,
  interval: CandleInterval,
): Promise<Candle[]> {
  const prices = queryClient.fetchQuery(priceHistoryQueryOptions(currency, from, to, interval))
  if (!quoteCurrency) return prices

  const quotes = queryClient.fetchQuery(priceHistoryQueryOptions(quoteCurrency, from, to, interval))
  const [baseBars, quoteBars] = await Promise.all([prices, quotes])
  return toPriceRatioBars(baseBars, quoteBars)
}

function priceHistoryQueryOptions(
  currency: Currency,
  from: number,
  to: number,
  interval: CandleInterval,
): ReturnType<typeof queryOptions<Candle[]>> {
  const token = getWrappedToken(currency)
  return queryOptions<Candle[]>({
    queryKey: ['priceChart', 'prices', token.chainId, getAddressKey(token.address), interval, from, to],
    queryFn: () =>
      loadPriceChartHistory(
        currency,
        from,
        Math.min(to, Math.floor(Date.now() / 1000)),
        interval,
        'price',
        'circulating',
      ),
    staleTime: 30_000,
    retry: false,
  })
}
