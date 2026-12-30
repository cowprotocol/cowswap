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
import { dcaDispatchAtom, type DcaDraft } from '../state/dcaDraft.atoms'
import { dcaPairAtom, dcaPairLimitAtom } from '../state/dcaOrder.atoms'
import { getPriceDelta, getPriceWarning } from '../utils/dcaPriceDetails.utils'

import type { PriceUnitWarning } from '../hooks/useDcaPriceUnitWarning'

interface DcaPriceFieldsProps {
  unitWarning?: PriceUnitWarning
  side: 'cap' | 'floor'
  pricePreset: number | 'custom'
  price: Fraction | undefined
  marketPrice: Fraction | undefined
}

export const DcaPriceFields = memo(function DcaPriceFields(props: DcaPriceFieldsProps): ReactNode {
  const { unitWarning, side, pricePreset: selected, price: limitPrice, marketPrice } = props
  const { pair, sellToken, buyToken } = useAtomValue(dcaPairAtom)
  const limit = useAtomValue(dcaPairLimitAtom)
  const dispatch = useSetAtom(dcaDispatchAtom)
  const isCap = side === 'cap'
  const baseToken = isCap ? buyToken : sellToken
  const quoteToken = isCap ? sellToken : buyToken
  const quote = quoteToken?.symbol
  const base = baseToken?.symbol
  const { t } = useLingui()
  const priceLabel = isCap ? t`Max price vs market` : t`Min price vs market`
  const presets = isCap ? [25, 50, 100] : [20, 30, 50]
  const updateLimit = (change: Omit<NonNullable<DcaDraft['limit']>, 'pair' | 'side'>): void =>
    dispatch({ type: 'limitChanged', limit: { pair, side, marketAtEdit: marketPrice, ...change } })
  const price = formatPrice(limitPrice)
  const priceLabelValue = (
    <strong>
      {price} {quote}
    </strong>
  )
  const delta = getPriceDelta(limitPrice, marketPrice)
  const warning =
    selected === 'custom' ? getPriceWarning(delta, isCap, getPriceDelta(limitPrice, limit?.marketAtEdit)) : undefined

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
              ? updateLimit({ value: formatPrice(limitPrice, false) })
              : updateLimit({ value: '', preset: next })
          }
        />
      </layoutStyles.ScheduleRow>
      {selected === 'custom' && (
        <>
          <styledEl.CustomPriceCard>
            <DcaCustomPrice
              key={pair + ':' + side}
              base={baseToken}
              quote={quoteToken}
              price={limitPrice}
              tokenValue={limit?.isTypedValue ? limit.value : formatInputAmount(limitPrice)}
              isCap={isCap}
              unitWarning={unitWarning}
              delta={delta}
              onChange={(value, enteredInUsd) => updateLimit({ value, isTypedValue: true, enteredInUsd })}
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
                onUsePreset={() => updateLimit({ value: '', preset: presets[0] })}
              />
            )}
          </styledEl.CustomPriceCard>
          <DcaPriceSlider
            blocked={unitWarning?.accepted === false}
            market={marketPrice}
            price={limitPrice}
            priceDelta={delta}
            isCap={isCap}
            showNearMarketWarning={warning?.kind === 'near'}
            onChange={(value) => updateLimit({ value })}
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

function formatPrice(price: Fraction | undefined, grouped = true): string {
  return price?.toSignificant(6, { groupSeparator: grouped ? ',' : '' }) ?? ''
}
