import { useAtomValue } from 'jotai'
import { memo, type ReactNode } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { InlineBanner } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'

import { DcaSummaryText } from '../pure/DcaSummary/DcaSummaryText.pure'
import { dcaCadenceAtom } from '../state/dcaDraft.atoms'

import type { DcaPriceProtectionKind } from '../dcaPrice.types'
import type { DcaScheduleResult, DcaScheduleError } from '../utils/dcaSchedule.utils'

const SCHEDULE_ERRORS: Record<Exclude<DcaScheduleError, 'numOfParts'>, MessageDescriptor> = {
  intervalMs: msg`Choose a different trading interval.`,
  startTime: msg`Choose a valid start date and time.`,
  validTo: msg`The plan ends too far in the future. Shorten it or start earlier.`,
  partSellAmount: msg`Enter a positive amount to sell each time.`,
  totalSellAmount: msg`The total is too large. Reduce the amount or shorten the plan.`,
}

interface DcaPlanSummaryProps {
  schedule: DcaScheduleResult | undefined
  hideSummary: boolean
  isStartTooEarly: boolean
  priceProtectionKind: DcaPriceProtectionKind
  sellSymbol?: string
  buySymbol?: string
}

export const DcaPlanSummary = memo(function DcaPlanSummary(props: DcaPlanSummaryProps): ReactNode {
  const { schedule: result, hideSummary, isStartTooEarly, priceProtectionKind, sellSymbol, buySymbol } = props
  const { i18n } = useLingui()
  const cadence = useAtomValue(dcaCadenceAtom)
  const schedule = result && !('error' in result) ? result : undefined
  const scheduleError = result && 'error' in result ? result.error : undefined
  return (
    <>
      {schedule && !hideSummary && !isStartTooEarly && (
        <DcaSummaryText
          cadenceKey={cadence}
          priceProtectionKind={priceProtectionKind}
          sellSymbol={sellSymbol}
          buySymbol={buySymbol}
          schedule={schedule}
        />
      )}
      {scheduleError && scheduleError !== 'numOfParts' && (
        <InlineBanner>{i18n._(SCHEDULE_ERRORS[scheduleError])}</InlineBanner>
      )}
    </>
  )
})
