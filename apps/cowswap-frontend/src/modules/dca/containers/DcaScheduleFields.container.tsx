import { useAtomValue, useSetAtom } from 'jotai'
import { type ReactNode, memo, useCallback } from 'react'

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
  numOfParts: number
  partPresets: number[]
  widgetDeadlineMinutes: number | undefined
}

export const DcaScheduleFields = memo(function DcaScheduleFields(props: DcaScheduleFieldsProps): ReactNode {
  const { batchStart, numOfParts, partPresets, widgetDeadlineMinutes } = props
  const draft = useAtomValue(dcaScheduleDraftAtom)
  const dispatch = useSetAtom(dcaDispatchAtom)
  const { t, i18n } = useLingui()
  const changeStart = useCallback(
    (startDateInput: string) => dispatch({ type: 'startChanged', startDateInput }),
    [dispatch],
  )
  const batchTime =
    batchStart && batchStart !== Date.parse(draft.startDateInput) / 1000
      ? new Date(batchStart * 1000).toLocaleString(i18n.locale, DCA_START_FORMAT)
      : undefined
  const valid = isValidTwapPartCount(numOfParts)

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
        durationPreset={draft.durationPreset}
        numOfParts={numOfParts}
        partPresets={partPresets}
        widgetDeadlineMinutes={widgetDeadlineMinutes}
        valid={valid}
        onDurationPresetChange={(durationPreset) =>
          dispatch({ type: 'durationPresetChanged', durationPreset, numOfParts })
        }
      >
        <DcaCustomDuration
          cadence={draft.cadence}
          startDateInput={draft.startDateInput}
          customDurationInput={draft.customDurationInput}
          valid={valid}
          onStartChange={changeStart}
          onCustomDurationChange={(units) =>
            dispatch({ type: 'customDurationChanged', customDurationInput: units?.toString() ?? '' })
          }
        />
      </DcaDurationFields>
      {draft.durationPreset === 'custom' && widgetDeadlineMinutes === undefined && batchTime && (
        <styledEl.PriceNote>
          <Trans>
            First batch starts at <strong>{batchTime}</strong> (your time).
          </Trans>
        </styledEl.PriceNote>
      )}
    </>
  )
})
