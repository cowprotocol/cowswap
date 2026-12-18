import { useAtom } from 'jotai'
import { type ReactNode } from 'react'

import { type Fraction, type Token } from '@cowprotocol/currency'
import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { DcaCustomPrice } from './DcaCustomPrice.container'

import * as layoutStyles from '../pure/DcaFormLayout/DcaFormLayout.styled'
import * as styledEl from '../pure/DcaPrice/DcaPrice.styled'
import { DcaPriceSlider } from '../pure/DcaPrice/DcaPriceSlider.pure'
import { dcaDraftAtom } from '../state/dcaDraft.atoms'

interface DcaPriceFieldsProps {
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
  const updateLimit = (value: string, preset?: number): void =>
    setDraft({ ...draft, limit: { pair, side, value, preset } })
  const price = limitPrice?.toSignificant(6)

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
          onChange={(next) => updateLimit(next === 'custom' ? (price ?? '') : '', next === 'custom' ? undefined : next)}
        />
      </layoutStyles.ScheduleRow>
      {selected === 'custom' && (
        <DcaCustomPrice
          key={pair + ':' + side}
          base={baseToken}
          quote={quoteToken}
          price={limitPrice}
          tokenValue={tokenValue}
          isCap={isCap}
          onChange={updateLimit}
        />
      )}
      {selected === 'custom' && (
        <DcaPriceSlider market={marketPrice} price={limitPrice} isCap={isCap} onChange={updateLimit} />
      )}
      {price && (
        <layoutStyles.PriceNote>
          {isCap ? (
            <Trans>
              A buy is skipped above{' '}
              <strong>
                {price} {quote}
              </strong>
              .
            </Trans>
          ) : (
            <Trans>
              A sell is skipped below{' '}
              <strong>
                {price} {quote}
              </strong>
              .
            </Trans>
          )}
        </layoutStyles.PriceNote>
      )}
    </styledEl.Price>
  )
}
