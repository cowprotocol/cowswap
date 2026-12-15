import { msg } from '@lingui/core/macro'

import { CANDLE_DOWN_COLOR, CANDLE_UP_COLOR } from './priceChart.constants'

import { TRADING_VIEW_LIBRARY_PATH } from '../lib/priceChartAdvancedWidget.service'

import type { CandleInterval } from '../lib/priceChart.types'
import type { ChartingLibraryWidgetOptions, ResolutionString } from 'charting_library'

const resolutionString = (value: string): ResolutionString => value as ResolutionString

export const ADVANCED_CHART_CONTAINER_ID = 'cow-swap-advanced-chart'
export const ADVANCED_CHART_EXCHANGE_NAME = 'CoW Swap'
export const ADVANCED_CHART_EXCHANGE_VALUE = 'cow-swap'
export const ADVANCED_CHART_SYMBOL_TYPE = 'spot crypto'
export const ADVANCED_CHART_DISABLE_BACKFILL_REQUESTS = true
export const ADVANCED_CHART_CANDLE_INTERVALS: Partial<Record<string, CandleInterval>> = {
  '1': '1m',
  '5': '5m',
  '15': '15m',
  '60': '1h',
  '240': '4h',
  '1D': '1d',
  '1W': '7d',
}
export const ADVANCED_CHART_SUPPORTED_RESOLUTIONS = Object.keys(ADVANCED_CHART_CANDLE_INTERVALS).map(resolutionString)
export const ADVANCED_CHART_TIME_FRAMES = [
  { range: '1H', description: msg`1 hour in 1 minute intervals`, resolution: resolutionString('1'), text: '1h' },
  { range: '1D', description: msg`1 day in 5 minute intervals`, resolution: resolutionString('5'), text: '1d' },
  { range: '1W', description: msg`1 week in 15 minute intervals`, resolution: resolutionString('15'), text: '7d' },
  { range: '1M', description: msg`1 month in 1 hour intervals`, resolution: resolutionString('60'), text: '1m' },
  { range: '1Y', description: msg`1 year in 1 day intervals`, resolution: resolutionString('1D'), text: '1y' },
  { range: 'All', description: msg`All history`, resolution: resolutionString('1W'), text: '1000y' },
] as const

export const ADVANCED_CHART_OPTIONS = {
  autosize: true,
  auto_save_delay: 5,
  disabled_features: [
    'create_volume_indicator_by_default',
    'display_market_status',
    'header_compare',
    'header_symbol_search',
    'show_symbol_logo_in_legend',
    'symbol_search_hot_key',
  ],
  enabled_features: [
    'hide_resolution_in_legend',
    'iframe_loading_compatibility_mode',
    'timeframes_toolbar',
    'header_in_fullscreen_mode',
    'side_toolbar_in_fullscreen_mode',
  ],
  favorites: {
    chartTypes: ['Candles', 'LineWithMarkers', 'Baseline'],
    intervals: ADVANCED_CHART_SUPPORTED_RESOLUTIONS,
  },
  interval: resolutionString('1D'),
  library_path: TRADING_VIEW_LIBRARY_PATH,
  overrides: {
    'mainSeriesProperties.candleStyle.upColor': CANDLE_UP_COLOR,
    'mainSeriesProperties.candleStyle.downColor': CANDLE_DOWN_COLOR,
    'mainSeriesProperties.candleStyle.borderUpColor': CANDLE_UP_COLOR,
    'mainSeriesProperties.candleStyle.borderDownColor': CANDLE_DOWN_COLOR,
    'mainSeriesProperties.candleStyle.wickUpColor': CANDLE_UP_COLOR,
    'mainSeriesProperties.candleStyle.wickDownColor': CANDLE_DOWN_COLOR,
    'mainSeriesProperties.statusViewStyle.symbolTextSource': 'description' as const,
    'mainSeriesProperties.statusViewStyle.showExchange': false,
  },
} satisfies Partial<ChartingLibraryWidgetOptions>
