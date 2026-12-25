import { ReactNode } from 'react'

import { useMediaQuery } from '@cowprotocol/common-hooks'
import { getCurrencyAddress } from '@cowprotocol/common-utils'
import { getAddressKey } from '@cowprotocol/cow-sdk'
import type { Currency } from '@cowprotocol/currency'
import { CloseIconButton, ContextMenu, ContextMenuItem, ContextMenuList, Media } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'
import { ChevronDown } from 'react-feather'

import { ChartMenu, ChartMenuButton } from './PriceChartControls.styled'
import * as styledEl from './PriceChartHeader.styled'
import { PriceChartSettingsDropdown } from './PriceChartSettingsDropdown'

import { formatPercentageChange, formatPriceChartValue } from '../lib/priceChart.utils'
import { getChartAssets, getChartQuoteSymbol } from '../lib/priceChartCurrency.utils'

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
  const compact = useMediaQuery(Media.upToLarge(false))
  const assets = getChartAssets(currencies, showRatios)
  const activeAsset = assets.find(
    ({ currency, quoteCurrency: quote }) => activeCurrency?.equals(currency) && quote === quoteCurrency,
  )
  const quoteSymbol = getChartQuoteSymbol(quoteCurrency)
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
        {compact && showRatios ? (
          <AssetMenu assets={assets} activeAsset={activeAsset} onSelect={onSelectCurrency} />
        ) : currencies.length > 1 ? (
          <styledEl.SegmentedControl aria-label={t`Price chart asset`} role="group">
            {assets.map(({ currency, quoteCurrency: quote, label }) => (
              <styledEl.SegmentedControlButton
                $isActive={Boolean(activeCurrency?.equals(currency) && quote === quoteCurrency)}
                aria-pressed={Boolean(activeCurrency?.equals(currency) && quote === quoteCurrency)}
                key={getAssetKey(currency, !!quote)}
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

function AssetMenu({
  assets,
  activeAsset,
  onSelect,
}: {
  assets: ReturnType<typeof getChartAssets>
  activeAsset?: ReturnType<typeof getChartAssets>[number]
  onSelect: PriceChartHeaderProps['onSelectCurrency']
}): ReactNode {
  const { t } = useLingui()
  const label = t`Price chart asset`

  return (
    <ChartMenu data-asset-menu>
      <ContextMenu>
        <ChartMenuButton aria-label={label} aria-description={activeAsset?.label}>
          {activeAsset?.label ?? label}
          <ChevronDown size={16} aria-hidden="true" />
        </ChartMenuButton>
        <ContextMenuList>
          {assets.map((asset) => (
            <ContextMenuItem
              key={getAssetKey(asset.currency, !!asset.quoteCurrency)}
              aria-current={asset === activeAsset || undefined}
              onSelect={() => onSelect(asset.currency, !!asset.quoteCurrency)}
            >
              {asset.label}
            </ContextMenuItem>
          ))}
        </ContextMenuList>
      </ContextMenu>
    </ChartMenu>
  )
}

function getAssetKey(currency: Currency, isRatio: boolean): string {
  return `${currency.chainId}:${getAddressKey(getCurrencyAddress(currency))}:${isRatio ? 'ratio' : 'usd'}`
}
