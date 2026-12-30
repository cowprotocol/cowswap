import { useAtomValue, useSetAtom } from 'jotai'
import { memo, type ReactNode } from 'react'

import { CurrencyAmount } from '@cowprotocol/currency'

import { Trans } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { useAdvancedOrdersActions } from 'modules/advancedOrders'

import * as styledEl from '../pure/DcaSummary/DcaSummary.styled'
import { dcaCadenceAtom, dcaDispatchAtom } from '../state/dcaDraft.atoms'

import type { DcaSchedule } from '../utils/dcaSchedule.utils'

interface DcaFeeWarningProps {
  percent: string
  schedule?: DcaSchedule
}

export const DcaFeeWarning = memo(function DcaFeeWarning({ percent, schedule }: DcaFeeWarningProps): ReactNode {
  const cadence = useAtomValue(dcaCadenceAtom)
  const dispatch = useSetAtom(dcaDispatchAtom)
  const { onUserInput } = useAdvancedOrdersActions()
  const total = schedule?.orderFields.sellAmount
  const weeks = Math.max(2, Math.round((schedule?.orderFields.numOfParts ?? 0) / 7))
  const weekly =
    total && cadence === 'every1day'
      ? CurrencyAmount.fromRawAmount(total.currency, total.quotient / BigInt(weeks))
      : undefined
  const amount = weekly?.toExact()
  const symbol = weekly?.currency.symbol

  function switchToWeekly(): void {
    if (!amount) return
    dispatch({ type: 'weeklyScheduleSelected', weeks })
    onUserInput(Field.INPUT, amount)
  }

  const budget = weekly?.multiply(weeks).toExact()
  return (
    <styledEl.FundingStrip data-tone="warning">
      <Trans>Costs take {percent}% of each buy.</Trans>{' '}
      {weekly?.greaterThan(0n) && (
        <styledEl.StripAction type="button" onClick={() => switchToWeekly()}>
          <Trans>
            Buy weekly: same {budget} {symbol} in {weeks} buys
          </Trans>
        </styledEl.StripAction>
      )}
    </styledEl.FundingStrip>
  )
})
