import { i18n } from '@lingui/core'

import type { useTheme } from 'common/hooks/useTheme'

import { formatPriceChartValue } from './priceChart.utils'
import { findChartSymbol } from './priceChartAdvancedSymbols.utils'
import { getChartQuoteSymbol } from './priceChartCurrency.utils'

import { TIME_RANGE_LABELS } from '../config/priceChart.constants'
import { ADVANCED_CHART_OPTIONS, ADVANCED_CHART_TIME_FRAMES } from '../config/priceChartAdvanced.constants'

import type { ChartSymbol } from './priceChartAdvancedSymbols.utils'
import type {
  ChartingLibraryWidgetOptions,
  ChartPropertiesOverrides,
  CustomFormatters,
  IChartingLibraryWidget,
  LanguageCode,
  Overrides,
} from 'charting_library'

const TRADING_VIEW_LANGUAGES = [
  'ar',
  'de',
  'en',
  'es',
  'fr',
  'it',
  'ja',
  'ko',
  'pl',
  'pt',
  'ru',
  'sv',
  'th',
  'tr',
  'vi',
  'zh',
] as const satisfies readonly LanguageCode[]

export function getThemeOverrides(theme: ReturnType<typeof useTheme>): Partial<ChartPropertiesOverrides> & Overrides {
  const { paper: backgroundColor, primary: primaryColor, text: textColor, border: gridColor } = theme

  return {
    ...ADVANCED_CHART_OPTIONS.overrides,
    'paneProperties.background': backgroundColor,
    'paneProperties.backgroundType': 'solid',
    'paneProperties.vertGridProperties.color': gridColor,
    'paneProperties.horzGridProperties.color': gridColor,
    'scalesProperties.textColor': textColor,
    'scalesProperties.lineColor': gridColor,
    'symbolWatermarkProperties.color': primaryColor,
  }
}

export function getTradingViewLocaleOptions(
  locale: string,
): Pick<ChartingLibraryWidgetOptions, 'locale' | 'time_frames'> {
  const language = locale.split('-')[0]

  return {
    locale: TRADING_VIEW_LANGUAGES.find((code) => code === language) ?? 'en',
    time_frames: ADVANCED_CHART_TIME_FRAMES.map(({ range, description, resolution, text }) => ({
      description: i18n._(description),
      resolution,
      text,
      title: i18n._(TIME_RANGE_LABELS[range]),
    })),
  }
}

export function getTradingViewPriceFormatter(
  symbols: ChartSymbol[],
  locale: string,
): NonNullable<CustomFormatters['priceFormatterFactory']> {
  return (symbolInfo) => {
    const ticker = symbolInfo?.ticker ?? symbolInfo?.name
    const symbol = ticker ? findChartSymbol(symbols, ticker) : undefined
    const quoteSymbol = getChartQuoteSymbol(symbol?.quoteCurrency)
    return { format: (value) => formatPriceChartValue(value, locale, quoteSymbol) }
  }
}

const VOLUME_STUDY_NAME = 'Volume'

export function syncTradingViewVolumeStudy(widget: IChartingLibraryWidget, hasVolume: boolean): void {
  const chart = widget.activeChart()
  const volumeStudies = chart.getAllStudies().filter((study) => study.name === VOLUME_STUDY_NAME)

  if (hasVolume) {
    if (!volumeStudies.length) {
      chart.createStudy(VOLUME_STUDY_NAME, true, false)
    }

    volumeStudies.forEach((study) => chart.getStudyById(study.id).mergeUp())
    return
  }

  volumeStudies.forEach((study) => chart.removeEntity(study.id, { disableUndo: true }))
}

// `widget.remove()` destroys the TradingView iframe, but the React state pointing at the widget is cleared in
// the same cleanup, so a later render can still run subscription teardown against the dead instance. Any
// widget-level call then throws inside the library: "Cannot read properties of null (reading 'doWhenApiIsReady')".
const removedWidgets = new WeakSet<IChartingLibraryWidget>()

export function isChartWidgetRemoved(widget: IChartingLibraryWidget): boolean {
  return removedWidgets.has(widget)
}

export function removeChartWidget(widget: IChartingLibraryWidget): void {
  removedWidgets.add(widget)
  widget.remove()
}
