import { useAtom } from 'jotai'
import type { ReactNode } from 'react'

import { CurrencyAmount } from '@cowprotocol/currency'

import { Trans } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { useAdvancedOrdersActions } from 'modules/advancedOrders'

import * as styledEl from '../pure/DcaSummary/DcaSummary.styled'
import { dcaDraftAtom } from '../state/dcaDraft.atoms'
import { DCA_CADENCES, type DcaSchedule } from '../utils/dcaSchedule.utils'

interface DcaFeeWarningProps {
  percent: string
  schedule?: DcaSchedule
}

export function DcaFeeWarning({ percent, schedule }: DcaFeeWarningProps): ReactNode {
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const { onUserInput } = useAdvancedOrdersActions()
  const total = schedule?.orderFields.sellAmount
  const weeks = Math.max(2, Math.round((schedule?.orderFields.numOfParts ?? 0) / 7))
  const weekly =
    total && draft.cadence === 'every1day'
      ? CurrencyAmount.fromRawAmount(total.currency, total.quotient / BigInt(weeks))
      : undefined
  const amount = weekly?.toExact()
  const symbol = weekly?.currency.symbol

  function switchToWeekly(): void {
    if (!amount) return
    const term = !draft.startsAt && DCA_CADENCES.every1week.tradePresets.includes(weeks) ? weeks : 'custom'
    setDraft({ ...draft, cadence: 'every1week', term, customUnits: String(weeks) })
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
}
