import { useAtomValue, useSetAtom } from 'jotai'
import { type ReactNode, useEffect, memo, useCallback } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

import { isValidTwapPartCount } from 'common/utils/twapOrderAmounts'

import * as styledEl from '../pure/DcaFormLayout/DcaFormLayout.styled'
import { DcaCustomDuration } from '../pure/DcaSchedule/DcaCustomDuration.pure'
import { DcaDurationFields } from '../pure/DcaSchedule/DcaDurationFields.pure'
import { dcaScheduleDraftAtom, dcaDispatchAtom } from '../state/dcaDraft.atoms'
import { DCA_START_FORMAT, type DcaCadenceKey } from '../utils/dcaSchedule.utils'

const CADENCE_LABELS: Record<DcaCadenceKey, MessageDescriptor> = {
  every1day: msg`Day`,
  every1week: msg`Week`,
  every2weeks: msg`2 weeks`,
  every30days: msg`30 days`,
}

interface DcaScheduleFieldsProps {
  batchStart?: number
  startInPast: boolean
  tradeCount: number
  tradePresets: number[]
  widgetDeadline: number | undefined
}

export const DcaScheduleFields = memo(function DcaScheduleFields({
  batchStart,
  startInPast,
  tradeCount,
  tradePresets,
  widgetDeadline,
}: DcaScheduleFieldsProps): ReactNode {
  const draft = useAtomValue(dcaScheduleDraftAtom)
  const dispatch = useSetAtom(dcaDispatchAtom)
  const { t, i18n } = useLingui()
  const { startsAt } = draft
  const changeStart = useCallback((startsAt: string) => dispatch({ type: 'startChanged', startsAt }), [dispatch])
  const batchTime =
    batchStart && batchStart !== Date.parse(startsAt) / 1000
      ? new Date(batchStart * 1000).toLocaleString(i18n.locale, DCA_START_FORMAT)
      : undefined
  const valid = isValidTwapPartCount(tradeCount)

  useEffect(() => {
    if (!startInPast || Date.parse(startsAt) > Date.now()) return

    dispatch({ type: 'startExpired', startsAt })
  }, [dispatch, startInPast, startsAt])

  return (
    <>
      <styledEl.ScheduleRow>
        <span>
          <Trans>Every</Trans>
        </span>
        <SegmentedRadioGroup
          label={t`Every`}
          variant="fullWidth"
          options={Object.entries(CADENCE_LABELS).map(([value, label]) => ({ value, label: i18n._(label) }))}
          value={draft.cadence}
          onChange={(value) => dispatch({ type: 'cadenceChanged', cadence: value as DcaCadenceKey })}
        />
      </styledEl.ScheduleRow>
      <DcaDurationFields
        cadence={draft.cadence}
        term={draft.term}
        tradeCount={tradeCount}
        tradePresets={tradePresets}
        widgetDeadline={widgetDeadline}
        valid={valid}
        onTermChange={(term) => dispatch({ type: 'termChanged', term, tradeCount })}
      >
        <DcaCustomDuration
          cadence={draft.cadence}
          startsAt={draft.startsAt}
          customUnits={draft.customUnits}
          valid={valid}
          onStartChange={changeStart}
          onLengthChange={(units) => dispatch({ type: 'lengthChanged', customUnits: units?.toString() ?? '' })}
        />
      </DcaDurationFields>
      {draft.term === 'custom' && widgetDeadline === undefined && batchTime && (
        <styledEl.PriceNote>
          <Trans>
            First batch starts at <strong>{batchTime}</strong> (your time).
          </Trans>
        </styledEl.PriceNote>
      )}
    </>
  )
})
