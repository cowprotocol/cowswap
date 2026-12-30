import { type ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'

import * as styledEl from './styles'

export function DcaPriceWarning({
  isCap,
  kind,
  percent: warningPercent,
  price,
  quote,
  marketPrice,
  marketMoved,
  buySymbol,
  onUsePreset,
}: {
  isCap: boolean
  kind: 'outside' | 'high' | 'near'
  percent: string
  price: string | undefined
  quote: string | undefined
  marketPrice: string
  marketMoved?: boolean
  buySymbol: string | undefined
  onUsePreset(): void
}): ReactNode {
  const { t } = useLingui()
  if (kind === 'high') {
    return (
      <styledEl.PriceWarning>{t`${price} ${quote} is ${warningPercent}% above market. Buys fill up to this price.`}</styledEl.PriceWarning>
    )
  }
  const outsideMarket = kind === 'outside'
  const buyWarning = outsideMarket
    ? t`${price} ${quote} is ${warningPercent}% below market. Buys wait for this price.`
    : t`A buy is skipped if ${buySymbol} rises more than ${warningPercent}%.`

  return (
    <styledEl.PriceWarning>
      {marketMoved && t`${buySymbol} rose to ${marketPrice} ${quote}.`}{' '}
      {isCap ? buyWarning : t`${price} ${quote} is ${warningPercent}% above market. Sales wait for this price.`}{' '}
      <styledEl.PriceWarningAction type="button" $ownLine={outsideMarket} onClick={onUsePreset}>
        {isCap ? t`Use +25%` : t`Use −20%`}
      </styledEl.PriceWarningAction>
    </styledEl.PriceWarning>
  )
}
