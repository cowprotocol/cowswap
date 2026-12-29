import { type ReactNode } from 'react'

import { CurrencyAmount, type Currency } from '@cowprotocol/currency'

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
  const { numOfParts } = schedule.orderFields
  const split =
    funded === 1n ? CurrencyAmount.fromRawAmount(balance.currency, balance.quotient / BigInt(numOfParts)) : undefined

  const warning = (funded === 0n && !schedule.orderFields.startTime) || !!split
  const symbol = balance.currency.symbol
  const amount = split?.toExact()

  const available = balance.toExact()
  return (
    <styledEl.FundingStrip data-tone={warning ? 'warning' : 'info'}>
      {split?.greaterThan(0n) ? (
        <Trans>
          Your {available} {symbol} covers 1 of {numOfParts} buys. Did you mean {available} {symbol} in total?{' '}
          <styledEl.StripAction type="button" onClick={() => onUserInput(Field.INPUT, split.toExact())}>
            Sell {amount} {symbol} each time
          </styledEl.StripAction>
        </Trans>
      ) : (
        <DcaTopUp balance={available} schedule={schedule} funded={funded} />
      )}
    </styledEl.FundingStrip>
  )
}
