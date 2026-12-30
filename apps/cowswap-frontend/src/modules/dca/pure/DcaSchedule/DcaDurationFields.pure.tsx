import { type ReactNode } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { InlineBanner, SegmentedRadioGroup } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Plural, Trans, useLingui } from '@lingui/react/macro'

import { type DcaCadenceKey } from '../../utils/dcaSchedule.utils'
import * as styledEl from '../DcaFormLayout/DcaFormLayout.styled'

const DURATION_LABELS: Record<DcaCadenceKey, Record<number, MessageDescriptor>> = {
  every1day: { 7: msg`1 week`, 14: msg`2 weeks`, 30: msg`1 month` },
  every1week: { 4: msg`1 month`, 13: msg`3 months`, 26: msg`6 months` },
  every2weeks: { 2: msg`1 month`, 6: msg`3 months`, 13: msg`6 months` },
  every30days: { 3: msg`3 months`, 6: msg`6 months`, 12: msg`1 year` },
}

interface DcaDurationFieldsProps {
  cadence: DcaCadenceKey
  durationPreset: number | 'custom' | null
  numOfParts: number
  partPresets: number[]
  widgetDeadlineMinutes: number | undefined
  valid: boolean
  onDurationPresetChange(durationPreset: number | 'custom'): void
  children: ReactNode
}

export function DcaDurationFields(props: DcaDurationFieldsProps): ReactNode {
  const { cadence, durationPreset, partPresets, widgetDeadlineMinutes, valid, onDurationPresetChange, children } = props
  const { t, i18n } = useLingui()
  if (widgetDeadlineMinutes !== undefined) {
    return valid ? (
      <styledEl.ScheduleRow>
        <span>
          <Trans>For</Trans>
        </span>
        <span>
          <Plural value={props.numOfParts} one="# trade (set by widget)" other="# trades (set by widget)" />
        </span>
      </styledEl.ScheduleRow>
    ) : (
      <InlineBanner>
        <Trans>The widget duration must fit at least two whole intervals. Choose another frequency or use TWAP.</Trans>
      </InlineBanner>
    )
  }

  return (
    <>
      <styledEl.ScheduleRow>
        <span>
          <Trans>For</Trans>
        </span>
        <SegmentedRadioGroup<number | 'custom'>
          label={t`For`}
          variant="fullWidth"
          options={[
            ...partPresets.map((value) => ({ value, label: i18n._(DURATION_LABELS[cadence][value]) })),
            { value: 'custom', label: t`Custom` },
          ]}
          value={durationPreset ?? props.numOfParts}
          onChange={onDurationPresetChange}
        />
      </styledEl.ScheduleRow>
      {durationPreset === 'custom' && children}
    </>
  )
}
