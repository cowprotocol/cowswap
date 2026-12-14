import { ReactNode } from 'react'

import { getCurrencyAddress } from '@cowprotocol/common-utils'
import { getAddressKey } from '@cowprotocol/cow-sdk'
import type { Currency } from '@cowprotocol/currency'
import { CloseIconButton } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'

import * as styledEl from './PriceChartHeader.styled'
import { PriceChartSettingsDropdown } from './PriceChartSettingsDropdown'

import { FALLBACK_TOKEN_SYMBOL } from '../config/priceChart.constants'
import { formatPercentageChange, formatPriceChartValue } from '../lib/priceChart.utils'
import { getChartAssets } from '../lib/priceChartCurrency.utils'

import type { ChartMetric, ExpansionControl } from '../lib/priceChart.types'

interface PriceChartHeaderProps {
  activeCurrency: Currency | undefined
  change?: number
  metric: ChartMetric
  onSelectMetric: (metric: ChartMetric) => void
  onSelectCurrency: (currency: Currency, isRatio: boolean) => void
  showRatios: boolean
  quoteCurrency?: Currency
  onClose?: () => void
  price?: number
  sizeControl?: ExpansionControl
  currencies: Currency[]
  controls?: ReactNode
}

export function PriceChartHeader({
  activeCurrency,
  change,
  metric,
  onSelectMetric,
  onSelectCurrency,
  showRatios,
  quoteCurrency,
  onClose,
  price,
  sizeControl,
  currencies,
  controls,
}: PriceChartHeaderProps): ReactNode {
  const { i18n, t } = useLingui()
  const quoteSymbol = quoteCurrency ? quoteCurrency.symbol || FALLBACK_TOKEN_SYMBOL : undefined
  const formattedValue = price === undefined ? undefined : formatPriceChartValue(price, i18n.locale, quoteSymbol)

  return (
    <styledEl.Header>
      <styledEl.Heading>
        <styledEl.MetricControl aria-label={t`Chart metric`} role="group">
          <styledEl.MetricButton
            $isActive={metric === 'price'}
            aria-pressed={metric === 'price'}
            onClick={() => onSelectMetric('price')}
            type="button"
          >
            {t`Price`}
          </styledEl.MetricButton>
          <styledEl.MetricButton
            $isActive={metric === 'marketCap'}
            aria-pressed={metric === 'marketCap'}
            onClick={() => onSelectMetric('marketCap')}
            type="button"
          >
            {t`Market Cap`}
          </styledEl.MetricButton>
        </styledEl.MetricControl>
        <styledEl.PriceSummary>
          {formattedValue !== undefined && change !== undefined ? (
            <>
              <styledEl.CurrentPrice>{formattedValue}</styledEl.CurrentPrice>
              {Math.abs(change) >= 0.00005 && (
                <styledEl.PriceChange $isPositive={change >= 0}>
                  {formatPercentageChange(change, i18n.locale)}
                </styledEl.PriceChange>
              )}
            </>
          ) : null}
        </styledEl.PriceSummary>
      </styledEl.Heading>
      <styledEl.Toolbar>
        {currencies.length > 1 ? (
          <styledEl.SegmentedControl aria-label={t`Price chart asset`} role="group">
            {getChartAssets(currencies, showRatios).map(({ currency, quoteCurrency: quote, label }) => (
              <styledEl.SegmentedControlButton
                $isActive={Boolean(activeCurrency?.equals(currency) && quote === quoteCurrency)}
                aria-pressed={Boolean(activeCurrency?.equals(currency) && quote === quoteCurrency)}
                key={`${currency.chainId}:${getAddressKey(getCurrencyAddress(currency))}:${quote ? 'ratio' : 'usd'}`}
                onClick={() => onSelectCurrency(currency, !!quote)}
                title={label}
                type="button"
              >
                {label}
              </styledEl.SegmentedControlButton>
            ))}
          </styledEl.SegmentedControl>
        ) : null}
        {controls}
      </styledEl.Toolbar>
      <styledEl.HeaderControls>
        <PriceChartSettingsDropdown sizeControl={sizeControl} />
        {onClose && <CloseIconButton onClick={onClose} />}
      </styledEl.HeaderControls>
    </styledEl.Header>
  )
}
