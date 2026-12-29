import { useAtom } from 'jotai'
import { type ReactNode } from 'react'

import { formatInputAmount } from '@cowprotocol/common-utils'
import { type Fraction, type Token } from '@cowprotocol/currency'
import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { DcaCustomPrice } from './DcaCustomPrice.container'

import * as layoutStyles from '../pure/DcaFormLayout/DcaFormLayout.styled'
import * as styledEl from '../pure/DcaPrice/DcaPrice.styled'
import { DcaPriceSlider } from '../pure/DcaPrice/DcaPriceSlider.pure'
import { DcaPriceWarning } from '../pure/DcaPrice/DcaPriceWarning.pure'
import { dcaDraftAtom } from '../state/dcaDraft.atoms'

import type { PriceUnitWarning } from '../hooks/useDcaPriceUnitWarning'

const NEAR_MARKET_CAP_PERCENT = 10

interface DcaPriceFieldsProps {
  unitWarning?: PriceUnitWarning
  pair: string
  side: 'cap' | 'floor'
  sellToken?: Token
  buyToken?: Token
  tokenValue: string
  pricePreset: number | 'custom'
  price: Fraction | undefined
  marketPrice: Fraction | undefined
}

export function DcaPriceFields({
  unitWarning,
  pair,
  side,
  sellToken,
  buyToken,
  tokenValue,
  pricePreset: selected,
  price: limitPrice,
  marketPrice,
}: DcaPriceFieldsProps): ReactNode {
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const isCap = side === 'cap'
  const baseToken = isCap ? buyToken : sellToken
  const quoteToken = isCap ? sellToken : buyToken
  const quote = quoteToken?.symbol
  const { t } = useLingui()
  const priceLabel = isCap ? t`Max price vs market` : t`Min price vs market`
  const presets = isCap ? [25, 50, 100] : [20, 30, 50]
  const updateLimit = (value: string, preset?: number, isTypedValue?: boolean, enteredInUsd?: boolean): void =>
    setDraft({ ...draft, limit: { pair, side, value, preset, isTypedValue, enteredInUsd } })
  const price = formatPrice(limitPrice)
  const priceLabelValue = (
    <strong>
      {price} {quote}
    </strong>
  )
  const delta = getPriceDelta(limitPrice, marketPrice)
  const warning = selected === 'custom' ? getPriceWarning(delta, isCap) : undefined

  return (
    <styledEl.Price>
      <layoutStyles.ScheduleRow>
        <span>{priceLabel}</span>
        <SegmentedRadioGroup<number | 'custom'>
          label={priceLabel}
          variant="fullWidth"
          value={selected}
          options={[
            ...presets.map((value) => ({ value, label: `${isCap ? '+' : '−'}${value}%` })),
            { value: 'custom', label: t`Custom` },
          ]}
          onChange={(next) => (next === 'custom' ? updateLimit(formatPrice(limitPrice, false)) : updateLimit('', next))}
        />
      </layoutStyles.ScheduleRow>
      {selected === 'custom' && (
        <styledEl.CustomPriceCard>
          <DcaCustomPrice
            key={pair + ':' + side}
            base={baseToken}
            quote={quoteToken}
            price={limitPrice}
            tokenValue={draft.limit?.isTypedValue ? tokenValue : formatInputAmount(limitPrice)}
            isCap={isCap}
            unitWarning={unitWarning}
            delta={delta}
            onChange={(value, enteredInUsd) => updateLimit(value, undefined, true, enteredInUsd)}
          />
          {warning && !unitWarning && (
            <DcaPriceWarning
              isCap={isCap}
              kind={warning.kind}
              percent={warning.percent}
              price={price}
              quote={quote}
              marketPrice={formatPrice(marketPrice)}
              buySymbol={buyToken?.symbol}
              onUsePreset={() => updateLimit('', presets[0])}
            />
          )}
        </styledEl.CustomPriceCard>
      )}
      {selected === 'custom' && (
        <DcaPriceSlider
          blocked={unitWarning?.accepted === false}
          market={marketPrice}
          price={limitPrice}
          priceDelta={delta}
          isCap={isCap}
          showNearMarketWarning={warning?.kind === 'near'}
          onChange={updateLimit}
        />
      )}
      {price && !warning && !unitWarning && (
        <layoutStyles.PriceNote>
          {isCap ? (
            <Trans>A buy is skipped above {priceLabelValue}.</Trans>
          ) : (
            <Trans>A sale is skipped below {priceLabelValue}.</Trans>
          )}
        </layoutStyles.PriceNote>
      )}
    </styledEl.Price>
  )
}

function formatPrice(price: Fraction | undefined, grouped = true): string {
  return price?.toSignificant(6, { groupSeparator: grouped ? ',' : '' }) ?? ''
}

function getPriceDelta(price: Fraction | undefined, market: Fraction | undefined): number | undefined {
  if (!price?.greaterThan(0) || !market?.greaterThan(0)) return undefined

  // The slider stores 12 significant digits, so rounding can put a 0% limit on either side of market.
  return Number(price.divide(market).subtract(1).multiply(100).toFixed(4))
}

function getPriceWarning(
  delta: number | undefined,
  isCap: boolean,
): { percent: string; kind: 'outside' | 'high' | 'near' } | undefined {
  if (delta === undefined) return undefined

  const outsideMarket = isCap ? delta < 0 : delta > 0
  const percent = Math.abs(delta).toFixed(0)
  if (outsideMarket) return { percent, kind: 'outside' }
  if (!isCap) return undefined
  if (delta > 100) return { percent, kind: 'high' }
  return delta <= NEAR_MARKET_CAP_PERCENT ? { percent, kind: 'near' } : undefined
}
