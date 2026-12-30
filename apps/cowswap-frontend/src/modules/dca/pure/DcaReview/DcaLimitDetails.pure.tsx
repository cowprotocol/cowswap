import { memo, ReactNode } from 'react'

import type { CurrencyAmount, Fraction, Token } from '@cowprotocol/currency'
import { TokenAmount } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { ConfirmDetailsItem, ReviewOrderModalAmountRow } from 'modules/trade'
import { TwapConfirmDetailsStyles as styledEl } from 'modules/twap'

import type { DcaPriceProtectionKind } from '../../dcaPrice.types'

interface DcaLimitDetailsProps {
  sellAmount: CurrencyAmount<Token>
  numOfParts: number
  minPartLimit: CurrencyAmount<Token>
  priceProtectionKind: DcaPriceProtectionKind
  worstAcceptedPrice: Fraction
  marketPrice: Fraction
}

export const DcaLimitDetails = memo(function DcaLimitDetails(props: DcaLimitDetailsProps): ReactNode {
  const { sellAmount, numOfParts, minPartLimit, priceProtectionKind, worstAcceptedPrice, marketPrice } = props
  const { t } = useLingui()
  const isCap = priceProtectionKind === 'cap'
  const sell = sellAmount.currency.symbol
  const buy = minPartLimit.currency.symbol
  const base = isCap ? buy : sell
  const unit = isCap ? sell : buy
  const delta = worstAcceptedPrice.divide(marketPrice).subtract(1).multiply(100)
  const percent = (delta.greaterThan(0) ? '+' : '') + delta.toSignificant(4) + '%'
  const limit = worstAcceptedPrice.toSignificant(8, { groupSeparator: ',' })
  const sellEach = sellAmount.divide(numOfParts)

  return (
    <>
      <ConfirmDetailsItem
        label={isCap ? t`Max price` : t`Min price`}
        tooltip={t`Your price limit includes trading costs and stays fixed once the plan is placed.`}
        withTimelineDot
      >
        <span title={worstAcceptedPrice.toSignificant(18)}>
          <Trans>
            {limit} {unit} per {base}
          </Trans>{' '}
          <styledEl.Muted>({percent})</styledEl.Muted>
        </span>
      </ConfirmDetailsItem>
      <ReviewOrderModalAmountRow
        highlighted
        amount={minPartLimit}
        label={t`Minimum per buy`}
        tooltip={t`The least you will receive after costs for each completed buy.`}
      />
      <styledEl.LimitNote>
        {isCap ? (
          <Trans>
            Your max price stays {limit} {unit} for the whole plan.
          </Trans>
        ) : (
          <Trans>
            Your min price stays {limit} {unit} for the whole plan.
          </Trans>
        )}
        <br />
        <Trans>
          A skipped buy keeps its <TokenAmount amount={sellEach} tokenSymbol={sellEach.currency} /> in your wallet.
        </Trans>
      </styledEl.LimitNote>
    </>
  )
})
