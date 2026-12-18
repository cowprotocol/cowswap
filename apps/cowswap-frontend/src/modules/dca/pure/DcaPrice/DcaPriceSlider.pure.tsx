import { type CSSProperties, type ReactNode } from 'react'

import { type Fraction } from '@cowprotocol/currency'

import { Trans, useLingui } from '@lingui/react/macro'
import { ChevronLeft, ChevronRight } from 'react-feather'

import * as styledEl from './DcaPrice.styled'
import { DcaPriceSliderWarning } from './DcaPriceSliderWarning.pure'

export function DcaPriceSlider({
  market,
  price,
  isCap,
  onChange,
}: {
  market: Fraction | undefined
  price: Fraction | undefined
  isCap: boolean
  onChange(value: string): void
}): ReactNode {
  const { t } = useLingui()
  const direction = isCap ? 1 : -1
  const max = isCap ? 100 : 99
  const delta = market
    ? price
        ?.divide(market)
        .subtract(1)
        .multiply(100 * direction)
    : undefined
  const percent = Number(delta?.toFixed(4) ?? 0)
  const sliderPercent = Math.min(max, Math.max(0, Math.round(percent)))
  const pricePercent = percent * direction
  const valueLabel = `${pricePercent < 0 ? '−' : '+'}${Math.round(Math.abs(pricePercent))}%`
  const position = market ? sliderPercent / max : 0.5

  return (
    <>
      <styledEl.PriceSlider
        data-disabled={!market || undefined}
        style={{ '--price-slider-position': position } as CSSProperties}
      >
        <styledEl.PriceSliderTrack aria-hidden="true">
          <span>{position >= 0.25 && (isCap ? <Trans>Buys</Trans> : <Trans>Sells</Trans>)}</span>
          <span>{position <= 0.75 && <Trans>Skipped</Trans>}</span>
        </styledEl.PriceSliderTrack>
        <styledEl.PriceSliderThumb aria-hidden="true">
          {market && <ChevronLeft size={14} />}
          {market ? valueLabel : '—'}
          {market && <ChevronRight size={14} />}
        </styledEl.PriceSliderThumb>
        <input
          type="range"
          min={0}
          max={max}
          value={sliderPercent}
          disabled={!market}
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
      {market && <DcaPriceSliderWarning delta={delta} isCap={isCap} hasValidPrice={price?.greaterThan(0) === true} />}
    </>
  )
}
