import { MessageDescriptor } from '@lingui/core'

import { msg } from '@lingui/core/macro'
import ms from 'ms.macro'

import type { TimeRange } from '../lib/priceChart.types'

export const FALLBACK_TOKEN_SYMBOL = 'TOKEN'

export const CANDLE_UP_COLOR = '#089981'
export const CANDLE_DOWN_COLOR = '#F23645'

export const PRICE_CHART_REFRESH_INTERVAL = ms`30s`

export const PRICE_CHART_TIMEOUT = ms`30s`

export const CANDLE_INTERVAL_SECONDS = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '1h': 3600,
  '4h': 14400,
  '1d': 86400,
  '7d': 604800,
} as const

export const CANDLE_INTERVALS = Object.keys(CANDLE_INTERVAL_SECONDS) as Array<keyof typeof CANDLE_INTERVAL_SECONDS>

export const TIME_RANGES = ['1H', '1D', '1W', '1M', '1Y', 'All'] as const

export const TIME_RANGE_LABELS: Record<TimeRange, MessageDescriptor> = {
  '1H': msg({ message: '1H', context: 'Price chart period', comment: '1 hour' }),
  '1D': msg({ message: '1D', context: 'Price chart period', comment: '1 day' }),
  '1W': msg({ message: '1W', context: 'Price chart period', comment: '1 week' }),
  '1M': msg({ message: '1M', context: 'Price chart period', comment: '1 month' }),
  '1Y': msg({ message: '1Y', context: 'Price chart period', comment: '1 year' }),
  All: msg({ message: 'All', context: 'Price chart period', comment: 'Full history' }),
}

export const BASE_LINE_STYLES = { lineStyle: 1, lineWidth: 1 } as const
