import type { ReactNode } from 'react'

import { ContextMenu, ContextMenuItem, ContextMenuList, SegmentedRadioGroup } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'
import { ChevronDown } from 'react-feather'
import { LuCandlestickChart, LuTrendingUp } from 'react-icons/lu'

import * as styledEl from './PriceChartControls.styled'

import { TIME_RANGES } from '../config/priceChart.constants'

import type { ChartType, TimeRange } from '../lib/priceChart.types'

export interface PriceChartControlsProps {
  compact?: boolean
  chartType: ChartType
  onChartTypeChange: (chartType: ChartType) => void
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
  const { t } = useLingui()

  return (
    <styledEl.FooterControls>
      <ChartTypeControl chartType={chartType} onChange={onChartTypeChange} />
      {compact ? (
        <styledEl.PeriodMenu>
          <ContextMenu>
            <styledEl.PeriodMenuButton aria-label={t`Price chart period: ${period}`}>
              {period}
              <ChevronDown size={16} aria-hidden="true" />
            </styledEl.PeriodMenuButton>
            <ContextMenuList>
              {TIME_RANGES.map((item) => (
                <ContextMenuItem key={item} onSelect={() => onPeriodChange(item)}>
                  {item}
                </ContextMenuItem>
              ))}
            </ContextMenuList>
          </ContextMenu>
        </styledEl.PeriodMenu>
      ) : (
        <SegmentedRadioGroup
          label={t`Price chart period`}
          options={TIME_RANGES.map((item) => ({ label: item, value: item }))}
          value={period}
          onChange={onPeriodChange}
        />
      )}
    </styledEl.FooterControls>
  )
}

function ChartTypeControl({ chartType, onChange }: ChartTypeControlProps): ReactNode {
  const { t } = useLingui()

  return (
    <SegmentedRadioGroup
      label={t`Price chart type`}
      options={[
        { value: 'line', label: t`Area chart`, icon: <LuTrendingUp aria-hidden="true" /> },
        { value: 'candles', label: t`Candlestick chart`, icon: <LuCandlestickChart aria-hidden="true" /> },
      ]}
      value={chartType}
      onChange={onChange}
    />
  )
}
