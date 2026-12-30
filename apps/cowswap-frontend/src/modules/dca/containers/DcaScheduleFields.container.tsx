import { useAtomValue, useSetAtom } from 'jotai'
import { type ReactNode, useEffect } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

import { isValidTwapPartCount } from 'common/utils/twapOrderAmounts'

import * as styledEl from '../pure/DcaFormLayout/DcaFormLayout.styled'
import { DcaCustomDuration } from '../pure/DcaSchedule/DcaCustomDuration.pure'
import { DcaDurationFields } from '../pure/DcaSchedule/DcaDurationFields.pure'
import * as scheduleStyles from '../pure/DcaSchedule/DcaSchedule.styled'
import { dcaScheduleDraftAtom, setDcaCadenceAtom, setDcaDurationAtom } from '../state/dcaDraft.atoms'
import { type DcaCadenceKey } from '../utils/dcaSchedule.utils'

const CADENCE_LABELS: Record<DcaCadenceKey, MessageDescriptor> = {
  every1day: msg`Day`,
  every1week: msg`Week`,
  every2weeks: msg`2 weeks`,
  every30days: msg`30 days`,
}

interface DcaScheduleFieldsProps {
  startInPast: boolean
  tradeCount: number
  tradePresets: number[]
  widgetDeadline: number | undefined
  children: ReactNode
}

export function DcaScheduleFields({
  startInPast,
  tradeCount,
  tradePresets,
  widgetDeadline,
  children,
}: DcaScheduleFieldsProps): ReactNode {
  const draft = useAtomValue(dcaScheduleDraftAtom)
  const setCadence = useSetAtom(setDcaCadenceAtom)
  const setDuration = useSetAtom(setDcaDurationAtom)
  const { t, i18n } = useLingui()
  const { startsAt } = draft
  const valid = isValidTwapPartCount(tradeCount)

  useEffect(() => {
    if (!startInPast) return

    setDuration({ expiredStart: startsAt })
  }, [setDuration, startInPast, startsAt])

  return (
    <scheduleStyles.Schedule aria-label={t`Schedule`}>
      <styledEl.ScheduleRow>
        <span>
          <Trans>Every</Trans>
        </span>
        <SegmentedRadioGroup
          label={t`Every`}
          variant="fullWidth"
          options={Object.entries(CADENCE_LABELS).map(([value, label]) => ({ value, label: i18n._(label) }))}
          value={draft.cadence}
          onChange={(value) => setCadence(value as DcaCadenceKey)}
        />
      </styledEl.ScheduleRow>
      <DcaDurationFields
        cadence={draft.cadence}
        term={draft.term}
        tradeCount={tradeCount}
        tradePresets={tradePresets}
        widgetDeadline={widgetDeadline}
        valid={valid}
        onTermChange={(term) => setDuration({ term, tradeCount })}
      >
        <DcaCustomDuration
          cadence={draft.cadence}
          startsAt={draft.startsAt}
          customUnits={draft.customUnits}
          valid={valid}
          onStartChange={(startsAt) => setDuration({ startsAt })}
          onLengthChange={(units) => setDuration({ customUnits: units?.toString() ?? '' })}
        />
      </DcaDurationFields>
      {children}
    </scheduleStyles.Schedule>
  )
}
