import type { ReactNode } from 'react'

import { ContextMenu, ContextMenuItem, ContextMenuList } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'
import { ChevronDown } from 'react-feather'
import { LuCandlestickChart, LuTrendingUp } from 'react-icons/lu'

import * as styledEl from './PriceChartControls.styled'

import { TIME_RANGE_LABELS, TIME_RANGES } from '../config/priceChart.constants'

import type { ChartType, TimeRange } from '../lib/priceChart.types'

export interface PriceChartControlsProps {
  compact?: boolean
  chartType: ChartType
  onChartTypeChange?: (chartType: ChartType) => void
  onPeriodChange: (period: TimeRange) => void
  period: TimeRange
}

interface ChartTypeControlProps {
  chartType: ChartType
  onChange: (chartType: ChartType) => void
}

export function PriceChartControls({
  compact = false,
  chartType,
  onChartTypeChange,
  onPeriodChange,
  period,
}: PriceChartControlsProps): ReactNode {
  const { i18n, t } = useLingui()
  const periodLabel = i18n._(TIME_RANGE_LABELS[period])

  return (
    <styledEl.FooterControls>
      {onChartTypeChange && <ChartTypeControl chartType={chartType} onChange={onChartTypeChange} />}
      {compact ? (
        <styledEl.PeriodMenu>
          <ContextMenu>
            <styledEl.PeriodMenuButton aria-label={t`Price chart period: ${periodLabel}`}>
              {periodLabel}
              <ChevronDown size={16} aria-hidden="true" />
            </styledEl.PeriodMenuButton>
            <ContextMenuList>
              {TIME_RANGES.map((item) => (
                <ContextMenuItem key={item} onSelect={() => onPeriodChange(item)}>
                  {i18n._(TIME_RANGE_LABELS[item])}
                </ContextMenuItem>
              ))}
            </ContextMenuList>
          </ContextMenu>
        </styledEl.PeriodMenu>
      ) : (
        <styledEl.Controls aria-label={t`Price chart period`} role="group">
          {TIME_RANGES.map((item) => (
            <styledEl.SegmentedControlButton
              $isActive={item === period}
              aria-pressed={item === period}
              key={item}
              onClick={() => onPeriodChange(item)}
              type="button"
            >
              {i18n._(TIME_RANGE_LABELS[item])}
            </styledEl.SegmentedControlButton>
          ))}
        </styledEl.Controls>
      )}
    </styledEl.FooterControls>
  )
}

function ChartTypeControl({ chartType, onChange }: ChartTypeControlProps): ReactNode {
  const { t } = useLingui()

  return (
    <styledEl.ChartTypeControls aria-label={t`Price chart type`} role="group">
      <styledEl.ChartTypeButton
        $isActive={chartType === 'line'}
        aria-label={t`Area chart`}
        aria-pressed={chartType === 'line'}
        onClick={() => onChange('line')}
        type="button"
      >
        <LuTrendingUp aria-hidden="true" />
      </styledEl.ChartTypeButton>
      <styledEl.ChartTypeButton
        $isActive={chartType === 'candles'}
        aria-label={t`Candlestick chart`}
        aria-pressed={chartType === 'candles'}
        onClick={() => onChange('candles')}
        type="button"
      >
        <LuCandlestickChart aria-hidden="true" />
      </styledEl.ChartTypeButton>
    </styledEl.ChartTypeControls>
  )
}
