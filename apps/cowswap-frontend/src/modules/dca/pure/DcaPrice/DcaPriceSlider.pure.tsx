import { type CSSProperties, type ReactNode } from 'react'

import { type Fraction } from '@cowprotocol/currency'
import { InlineBanner } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import { ChevronLeft, ChevronRight } from 'react-feather'

import * as styledEl from './styles'

import { formatSliderPercent } from '../../utils/dcaPriceProtection.utils'

const MIN_LABEL_FRACTION = 0.15

interface DcaPriceSliderProps {
  blocked: boolean
  market?: Fraction
  worstAcceptedPrice?: Fraction
  priceDelta: number | undefined
  showNearMarketWarning: boolean
  isCap: boolean
  onChange(value: string): void
}

export function DcaPriceSlider(props: DcaPriceSliderProps): ReactNode {
  const { blocked, market, worstAcceptedPrice, priceDelta, showNearMarketWarning, isCap, onChange } = props
  const { t } = useLingui()
  const direction = isCap ? 1 : -1
  const max = isCap ? 100 : 50
  const pricePercent = priceDelta ?? 0
  const percent = pricePercent * direction
  const sliderPercent = Math.min(max, Math.max(0, Math.round(percent)))
  const aboveRange = isCap && pricePercent > 100
  const valueLabel = formatSliderPercent(pricePercent)
  const position = market ? sliderPercent / max : 0.5
  const showInvalidPrice = market && !worstAcceptedPrice?.greaterThan(0)

  return (
    <>
      <styledEl.PriceSlider
        data-wide={valueLabel.length >= 5}
        data-blocked={blocked}
        data-all-skipped={percent < 0}
        data-floor={!isCap}
        data-disabled={!market || undefined}
        style={{ '--price-slider-position': position } as CSSProperties}
      >
        <styledEl.PriceSliderTrack
          aria-hidden="true"
          $warn={showNearMarketWarning || aboveRange}
          $aboveRange={aboveRange}
        >
          <span>{position >= MIN_LABEL_FRACTION && (isCap ? <Trans>Buys</Trans> : <Trans>Sells</Trans>)}</span>
          <span>{position <= 1 - MIN_LABEL_FRACTION && <Trans>Skipped</Trans>}</span>
        </styledEl.PriceSliderTrack>
        <styledEl.PriceSliderThumb aria-hidden="true">
          {market && <ChevronLeft size={12} />}
          {market ? valueLabel : '—'}
          {market && <ChevronRight size={12} />}
        </styledEl.PriceSliderThumb>
        <input
          type="range"
          min={0}
          max={max}
          value={sliderPercent}
          disabled={blocked || !market}
          aria-label={isCap ? t`Maximum price above market (%)` : t`Minimum price below market (%)`}
          aria-valuetext={market ? valueLabel : undefined}
          onChange={(event) => {
            if (!market) return
            const value = market
              .multiply(100 + Number(event.target.value) * direction)
              .divide(100)
              .toSignificant(12)
            onChange(value)
          }}
        />
      </styledEl.PriceSlider>
      {showInvalidPrice && (
        <InlineBanner>
          <Trans>Enter a price above zero.</Trans>
        </InlineBanner>
      )}
    </>
  )
}
