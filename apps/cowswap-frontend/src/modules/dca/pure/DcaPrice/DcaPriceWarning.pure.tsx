import { type ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaPrice.styled'

export function DcaPriceWarning({
  isCap,
  outsideMarket,
  percent: warningPercent,
  price,
  quote,
  buySymbol,
  onUsePreset,
}: {
  isCap: boolean
  outsideMarket: boolean
  percent: string
  price: string | undefined
  quote: string | undefined
  buySymbol: string | undefined
  onUsePreset(): void
}): ReactNode {
  const { t } = useLingui()
  const buyWarning = outsideMarket
    ? t`${price} ${quote} is ${warningPercent}% below market. Buys wait for this price.`
    : t`A buy is skipped if ${buySymbol} rises more than ${warningPercent}%.`

  return (
    <styledEl.PriceWarning>
      {isCap ? buyWarning : t`${price} ${quote} is ${warningPercent}% above market. Sales wait for this price.`}{' '}
      <styledEl.PriceWarningAction type="button" $ownLine={outsideMarket} onClick={onUsePreset}>
        {isCap ? t`Use +25%` : t`Use −20%`}
      </styledEl.PriceWarningAction>
    </styledEl.PriceWarning>
  )
}
