import { useAtomValue, useSetAtom } from 'jotai'
import { memo, type ReactNode } from 'react'

import { formatInputAmount } from '@cowprotocol/common-utils'
import { type Fraction } from '@cowprotocol/currency'
import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { DcaCustomPrice } from './DcaCustomPrice.container'

import * as layoutStyles from '../pure/DcaFormLayout/DcaFormLayout.styled'
import { DcaMarketLabel } from '../pure/DcaPrice/DcaMarketLabel.pure'
import { DcaPriceSlider } from '../pure/DcaPrice/DcaPriceSlider.pure'
import { DcaPriceWarning } from '../pure/DcaPrice/DcaPriceWarning.pure'
import * as styledEl from '../pure/DcaPrice/styles'
import { dcaDispatchAtom } from '../state/dcaDraft.atoms'
import { dcaPairAtom, dcaPairLimitAtom } from '../state/dcaOrder.atoms'
import { getPriceDelta, getPriceWarning } from '../utils/dcaPriceDetails.utils'

import type { DcaPriceProtectionKind, DcaPriceProtectionInput, DcaPriceSource } from '../dcaPrice.types'
import type { PriceUnitWarning } from '../hooks/useDcaPriceUnitWarning'

interface DcaPriceFieldsProps {
  unitWarning?: PriceUnitWarning
  priceProtectionKind: DcaPriceProtectionKind
  priceProtectionPreset: number | 'custom'
  worstAcceptedPrice?: Fraction
  marketPrice?: Fraction
}

export const DcaPriceFields = memo(function DcaPriceFields(props: DcaPriceFieldsProps): ReactNode {
  const { unitWarning, priceProtectionKind, priceProtectionPreset: selected, worstAcceptedPrice, marketPrice } = props
  const { pairKey, sellToken, buyToken } = useAtomValue(dcaPairAtom)
  const limit = useAtomValue(dcaPairLimitAtom)
  const dispatch = useSetAtom(dcaDispatchAtom)
  const isCap = priceProtectionKind === 'cap'
  const baseToken = isCap ? buyToken : sellToken
  const quoteToken = isCap ? sellToken : buyToken
  const quote = quoteToken?.symbol
  const base = baseToken?.symbol
  const { t } = useLingui()
  const priceLabel = isCap ? t`Max price vs market` : t`Min price vs market`
  const presets = isCap ? [25, 50, 100] : [20, 30, 50]
  const updateLimit = (change: DcaPriceProtectionInput): void =>
    dispatch({ type: 'limitChanged', limit: { pairKey, priceProtectionKind, ...change } })
  const updateCustom = (value: string, source: DcaPriceSource): void =>
    updateLimit({ kind: 'custom', value, source, marketAtEdit: marketPrice })
  const custom = limit?.kind === 'custom' ? limit : undefined
  const price = formatPrice(worstAcceptedPrice)
  const priceLabelValue = (
    <strong>
      {price} {quote}
    </strong>
  )
  const delta = getPriceDelta(worstAcceptedPrice, marketPrice)
  const warning =
    selected === 'custom'
      ? getPriceWarning(delta, isCap, getPriceDelta(worstAcceptedPrice, custom?.marketAtEdit))
      : undefined

  return (
    <styledEl.Price>
      <layoutStyles.ScheduleRow>
        <DcaMarketLabel isCap={isCap} market={marketPrice} base={base} quote={quote} />
        <SegmentedRadioGroup<number | 'custom'>
          label={priceLabel}
          variant="fullWidth"
          value={selected}
          options={[
            ...presets.map((value) => ({ value, label: `${isCap ? '+' : '−'}${value}%` })),
            { value: 'custom', label: t`Custom` },
          ]}
          onChange={(next) =>
            next === 'custom'
              ? updateCustom(formatPrice(worstAcceptedPrice, false), 'initial')
              : updateLimit({ kind: 'preset', percent: next })
          }
        />
      </layoutStyles.ScheduleRow>
      {selected === 'custom' && (
        <>
          <styledEl.CustomPriceCard>
            <DcaCustomPrice
              key={pairKey + ':' + priceProtectionKind}
              base={baseToken}
              quote={quoteToken}
              worstAcceptedPrice={worstAcceptedPrice}
              tokenValue={getTokenValue(limit, worstAcceptedPrice)}
              isCap={isCap}
              unitWarning={unitWarning}
              delta={delta}
              onChange={updateCustom}
            />
            {warning && !unitWarning && (
              <DcaPriceWarning
                isCap={isCap}
                kind={warning.kind}
                percent={warning.percent}
                price={price}
                quote={quote}
                marketPrice={formatPrice(marketPrice)}
                marketMoved={warning.marketMoved}
                buySymbol={base}
                onUsePreset={() => updateLimit({ kind: 'preset', percent: presets[0] })}
              />
            )}
          </styledEl.CustomPriceCard>
          <DcaPriceSlider
            blocked={unitWarning?.accepted === false}
            market={marketPrice}
            worstAcceptedPrice={worstAcceptedPrice}
            priceDelta={delta}
            isCap={isCap}
            showNearMarketWarning={warning?.kind === 'near'}
            onChange={(value) => updateCustom(value, 'slider')}
          />
        </>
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
})

function formatPrice(worstAcceptedPrice: Fraction | undefined, grouped = true): string {
  return worstAcceptedPrice?.toSignificant(6, { groupSeparator: grouped ? ',' : '' }) ?? ''
}

function getTokenValue(limit: DcaPriceProtectionInput | null, worstAcceptedPrice: Fraction | undefined): string {
  if (limit?.kind === 'custom' && (limit.source === 'token' || limit.source === 'usd')) return limit.value
  return formatInputAmount(worstAcceptedPrice)
}
