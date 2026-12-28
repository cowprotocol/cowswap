import { type ReactNode } from 'react'

import { CurrencyAmount, type Currency } from '@cowprotocol/currency'
import { ButtonSecondary, ButtonSize } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { useAdvancedOrdersActions } from 'modules/advancedOrders'

import * as styledEl from '../pure/DcaSummary/DcaSummary.styled'
import { DcaTopUp } from '../pure/DcaSummary/DcaTopUp.pure'

import type { DcaSchedule } from '../utils/dcaSchedule.utils'

interface DcaFundingProps {
  balance: CurrencyAmount<Currency>
  schedule: DcaSchedule
  funded: bigint
}

export function DcaFunding({ balance, schedule, funded }: DcaFundingProps): ReactNode {
  const { onUserInput } = useAdvancedOrdersActions()
  const { sellAmount, numOfParts } = schedule.orderFields
  const split =
    balance.currency.equals(sellAmount.currency) && balance.equalTo(sellAmount.divide(numOfParts))
      ? CurrencyAmount.fromRawAmount(balance.currency, balance.quotient / BigInt(numOfParts))
      : undefined

  return (
    <styledEl.FundingStrip>
      <span>
        <DcaTopUp schedule={schedule} funded={funded} compact />
      </span>
      {split?.greaterThan(0n) && (
        <ButtonSecondary
          buttonSize={ButtonSize.SMALL}
          type="button"
          onClick={() => onUserInput(Field.INPUT, split.toExact())}
        >
          <Trans>Split my balance across {numOfParts} trades</Trans>
        </ButtonSecondary>
      )}
    </styledEl.FundingStrip>
  )
}
