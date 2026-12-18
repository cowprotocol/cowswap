import { useAtomValue } from 'jotai'
import { type ReactNode } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { InlineBanner } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'

import { DcaFunding } from './DcaFunding.container'
import { DcaNativeActions } from './DcaNativeActions.container'

import * as styledEl from '../pure/DcaSummary/DcaSummary.styled'
import { DcaSummaryText } from '../pure/DcaSummary/DcaSummaryText.pure'
import { dcaDraftAtom } from '../state/dcaDraft.atoms'

import type { DcaSchedule, DcaScheduleError } from '../utils/dcaSchedule.utils'

const SCHEDULE_ERRORS: Record<Exclude<DcaScheduleError, 'tradeCount'>, MessageDescriptor> = {
  intervalMs: msg`Choose a different trading interval.`,
  startTime: msg`Choose a valid start date and time.`,
  validTo: msg`The plan ends too far in the future. Shorten it or start earlier.`,
  sellPerTrade: msg`Enter a positive amount to sell each time.`,
  totalSellAmount: msg`The total is too large. Reduce the amount or shorten the plan.`,
}

interface DcaPlanSummaryProps {
  schedule: DcaSchedule | { error: DcaScheduleError } | undefined
  startInPast: boolean
  funded: bigint | undefined
  side: 'cap' | 'floor'
  sellSymbol?: string
  buySymbol?: string
  nativeSell: boolean
  children: ReactNode
}

export function DcaPlanSummary({
  schedule: result,
  startInPast,
  funded,
  side,
  sellSymbol,
  buySymbol,
  nativeSell,
  children,
}: DcaPlanSummaryProps): ReactNode {
  const { i18n } = useLingui()
  const cadence = useAtomValue(dcaDraftAtom).cadence
  const schedule = result && !('error' in result) ? result : undefined
  const scheduleError = result && 'error' in result ? result.error : undefined
  return (
    <styledEl.Summary>
      {schedule && !startInPast && (
        <DcaSummaryText
          cadenceKey={cadence}
          side={side}
          sellSymbol={sellSymbol}
          buySymbol={buySymbol}
          schedule={schedule}
        />
      )}
      {scheduleError && scheduleError !== 'tradeCount' && (
        <InlineBanner>{i18n._(SCHEDULE_ERRORS[scheduleError])}</InlineBanner>
      )}
      {schedule && !startInPast && funded !== undefined && funded < BigInt(schedule.orderFields.numOfParts) && (
        <DcaFunding schedule={schedule} funded={funded} />
      )}
      {children}
      {nativeSell && <DcaNativeActions />}
    </styledEl.Summary>
  )
}
