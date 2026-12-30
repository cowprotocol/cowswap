import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { getJotaiIsolatedStorage } from '@cowprotocol/core'

import type { ChartPair } from '../lib/priceChart.types'

export const priceChartPairAtom = atomWithStorage<ChartPair>(
  'priceChartSelection:v0',
  'sell-usd',
  getJotaiIsolatedStorage(),
  { getOnInit: true },
)

const showRatiosAtom = atomWithStorage('price-chart-show-ratios:v0', false, getJotaiIsolatedStorage(), {
  getOnInit: true,
})

export const priceChartShowRatiosAtom = atom(
  (get) => get(showRatiosAtom),
  (get, set, enabled: boolean) => {
    set(showRatiosAtom, enabled)
    if (enabled) return

    const pair = get(priceChartPairAtom)
    if (pair === 'sell-buy') set(priceChartPairAtom, 'sell-usd')
    if (pair === 'buy-sell') set(priceChartPairAtom, 'buy-usd')
  },
)
