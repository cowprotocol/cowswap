import { useAtom, useAtomValue } from 'jotai'
import { memo, ReactNode, useCallback, useMemo } from 'react'

import { useMediaQuery } from '@cowprotocol/common-hooks'
import type { Currency, Fraction, Price } from '@cowprotocol/currency'
import { DialogOrInline, Media, Modal } from '@cowprotocol/ui'
import { useWalletInfo } from '@cowprotocol/wallet'

import { useLingui } from '@lingui/react/macro'

import { useOnlyPendingOrders } from 'legacy/state/orders/hooks'

import { ChartWrapper } from 'modules/trade'

import { AdvancedPriceChart } from './AdvancedPriceChart.container'
import { SimplePriceChart } from './SimplePriceChart.container'

import { useExecutedOrderChartMarkers } from '../hooks/useExecutedOrderChartMarkers'
import { useOpenLimitOrderChartLines } from '../hooks/useOpenLimitOrderChartLines'
import { usePriceChartLimitPrice } from '../hooks/usePriceChartLimitPrice'
import { usePriceChartVisibility } from '../hooks/usePriceChartVisibility'
import { getChartQuote } from '../lib/priceChartCurrency.utils'
import { PriceChartStatus } from '../pure/PriceChartStatus'
import { OverlayState } from '../pure/SimplePriceChart.styled'
import { priceChartExpandedAtom } from '../state/priceChartExpandedAtom'
import { priceChartMetricAtom } from '../state/priceChartMetricAtom'
import { priceChartModalOpenAtom } from '../state/priceChartModalOpenAtom'
import { priceChartModeAtom } from '../state/priceChartModeAtom'
import { priceChartPairAtom, priceChartShowRatiosAtom } from '../state/priceChartPairAtom'
import { priceChartSupplyVariantAtom } from '../state/priceChartSupplyVariantAtom'

import type { PriceChartReferenceLine } from '../lib/priceChart.types'

export interface PriceChartProps {
  inputCurrency: Currency | null
  outputCurrency: Currency | null
  selectedCurrency?: Currency | null
  onSelectCurrency?: (currency: Currency) => void
  expandable?: boolean
  onSelectLimitPrice?: (rate: Fraction) => void
  referenceLines?: PriceChartReferenceLine<Price<Currency, Currency> | null>[]
}

export const PriceChart = memo(function PriceChart({
  inputCurrency,
  outputCurrency,
  expandable = false,
  selectedCurrency,
  onSelectCurrency,
  onSelectLimitPrice,
  referenceLines,
}: PriceChartProps): ReactNode {
  const { t } = useLingui()
  const chartMode = useAtomValue(priceChartModeAtom)
  const isUpToMedium = useMediaQuery(Media.upToMedium(false))
  const [isModalOpen, setIsModalOpen] = useAtom(priceChartModalOpenAtom)
  const isVisible = usePriceChartVisibility()
  const [isExpanded, setIsExpanded] = useAtom(priceChartExpandedAtom)
  const supplyVariant = useAtomValue(priceChartSupplyVariantAtom)
  const [metric, setMetric] = useAtom(priceChartMetricAtom)
  const currencies = useMemo(
    () => [inputCurrency, outputCurrency].filter((currency): currency is Currency => currency !== null),
    [inputCurrency, outputCurrency],
  )
  const [selectedPair, setSelectedPair] = useAtom(priceChartPairAtom)
  const ratiosEnabled = useAtomValue(priceChartShowRatiosAtom)
  const { showRatios, quoteCurrency } = getChartQuote(currencies, selectedPair, metric, ratiosEnabled)
  const pairCurrency = selectedPair === 'buy-usd' || selectedPair === 'buy-sell' ? outputCurrency : inputCurrency
  const activeCurrency = (quoteCurrency ? pairCurrency : selectedCurrency) ?? pairCurrency ?? currencies[0]
  const executionMarkers = useExecutedOrderChartMarkers({ activeCurrency, inputCurrency, outputCurrency })
  const { account, chainId } = useWalletInfo()
  const pendingOrders = useOnlyPendingOrders(chainId, account)
  const openOrderLines = useOpenLimitOrderChartLines({ inputCurrency, orders: pendingOrders, outputCurrency })
  const chartReferenceLines = useMemo(
    () => [...(referenceLines ?? []), ...openOrderLines],
    [referenceLines, openOrderLines],
  )
  const handleSelectCurrency = useCallback(
    (currency: Currency, isRatio: boolean) => {
      const isSell = inputCurrency?.equals(currency)
      if (isRatio) {
        setMetric('price')
        setSelectedPair(isSell ? 'sell-buy' : 'buy-sell')
      } else {
        setSelectedPair(isSell ? 'sell-usd' : 'buy-usd')
      }
      onSelectCurrency?.(currency)
    },
    [inputCurrency, setMetric, setSelectedPair, onSelectCurrency],
  )
  const limitPriceProps = usePriceChartLimitPrice({
    activeCurrency,
    inputCurrency,
    outputCurrency,
    metric,
    supplyVariant,
    referenceLines: chartReferenceLines,
    onSelectLimitPrice,
  })
  if (!isVisible) return null

  const chartProps = {
    ...(quoteCurrency ? { executionMarkers: [], referenceLines: [] } : { ...limitPriceProps, executionMarkers }),
    showRatios,
    quoteCurrency,
    activeCurrency,
    metric,
    onSelectMetric: setMetric,
    onSelectCurrency: handleSelectCurrency,
    onClose: isUpToMedium ? () => setIsModalOpen(false) : undefined,
    sizeControl:
      expandable && !isUpToMedium ? { isExpanded, onToggle: () => setIsExpanded((value) => !value) } : undefined,
    currencies,
    supplyVariant,
  }

  const chart = (
    <ChartWrapper
      $isExpanded={!isUpToMedium && (!expandable || isExpanded)}
      $inDrawer={isUpToMedium}
      className="price-chart trade-orders-table"
      data-expanded={!isUpToMedium && expandable && isExpanded}
    >
      {currencies.length === 0 ? (
        <OverlayState>
          <PriceChartStatus isPending isError={false} />
        </OverlayState>
      ) : chartMode === 'advanced' ? (
        <AdvancedPriceChart {...chartProps} />
      ) : (
        <SimplePriceChart {...chartProps} />
      )}
    </ChartWrapper>
  )

  return (
    <DialogOrInline
      isDialog={isUpToMedium}
      isOpen={isModalOpen}
      onOpenChange={setIsModalOpen}
      a11yTitle={t`Price chart`}
    >
      {isUpToMedium ? <Modal.Root>{chart}</Modal.Root> : chart}
    </DialogOrInline>
  )
})
