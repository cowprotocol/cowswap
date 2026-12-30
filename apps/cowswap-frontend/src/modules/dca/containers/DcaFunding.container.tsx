import { memo, type ReactNode } from 'react'

import { formatTokenAmount } from '@cowprotocol/common-utils'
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
  fundedParts: bigint
}

export const DcaFunding = memo(function DcaFunding(props: DcaFundingProps): ReactNode {
  const { balance, schedule, fundedParts } = props
  const { onUserInput } = useAdvancedOrdersActions()
  const { numOfParts } = schedule.orderFields
  const split =
    fundedParts === 1n
      ? CurrencyAmount.fromRawAmount(balance.currency, balance.quotient / BigInt(numOfParts))
      : undefined

  const warning = (fundedParts === 0n && !schedule.orderFields.startTime) || !!split
  const symbol = balance.currency.symbol
  const amount =
    split && split.quotient >= split.decimalScale && split.currency.decimals > 2 ? split.toFixed(2) : split?.toExact()
  const available = formatTokenAmount(balance)
  return (
    <styledEl.FundingStrip data-tone={warning ? 'warning' : 'info'}>
      {amount && split?.greaterThan(0n) ? (
        <Trans>
          Your {available} {symbol} covers 1 of {numOfParts} buys. Did you mean {available} {symbol} in total?{' '}
          <styledEl.StripAction type="button" onClick={() => onUserInput(Field.INPUT, amount)}>
            Sell {amount} {symbol} each time
          </styledEl.StripAction>
        </Trans>
      ) : (
        <DcaTopUp balance={available} schedule={schedule} fundedParts={fundedParts} />
      )}
    </styledEl.FundingStrip>
  )
})
