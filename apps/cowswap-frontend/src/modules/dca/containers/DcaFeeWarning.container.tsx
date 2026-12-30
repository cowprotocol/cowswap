import { useAtomValue, useSetAtom } from 'jotai'
import { memo, type ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { useAdvancedOrdersActions } from 'modules/advancedOrders'

import * as styledEl from '../pure/DcaSummary/DcaSummary.styled'
import { dcaCadenceAtom, dcaDispatchAtom } from '../state/dcaDraft.atoms'
import { getWeeklyAlternative, type DcaSchedule } from '../utils/dcaSchedule.utils'

interface DcaFeeWarningProps {
  percent: string
  schedule?: DcaSchedule
}

export const DcaFeeWarning = memo(function DcaFeeWarning(props: DcaFeeWarningProps): ReactNode {
  const { percent, schedule } = props
  const cadence = useAtomValue(dcaCadenceAtom)
  const dispatch = useSetAtom(dcaDispatchAtom)
  const { onUserInput } = useAdvancedOrdersActions()
  const { weeks, amount, budget, symbol } = getWeeklyAlternative(cadence, schedule) ?? {}

  function switchToWeekly(): void {
    if (!amount || !weeks) return
    dispatch({ type: 'weeklyScheduleSelected', weeks })
    onUserInput(Field.INPUT, amount)
  }

  return (
    <styledEl.FundingStrip data-tone="warning">
      <Trans>Costs take {percent}% of each buy.</Trans>{' '}
      {amount && (
        <styledEl.StripAction type="button" onClick={() => switchToWeekly()}>
          <Trans>
            Buy weekly: same {budget} {symbol} in {weeks} buys
          </Trans>
        </styledEl.StripAction>
      )}
    </styledEl.FundingStrip>
  )
})
