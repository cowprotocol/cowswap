import { type ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaSchedule.styled'
import { DcaStartField } from './DcaStartField.pure'

import { type DcaCadenceKey } from '../../utils/dcaSchedule.utils'

interface DcaCustomDurationProps {
  cadence: DcaCadenceKey
  startsAt: string
  customUnits: string
  valid: boolean
  onStartChange(value: string): void
  onLengthChange(units: number | null): void
}

export function DcaCustomDuration(props: DcaCustomDurationProps): ReactNode {
  const { cadence, startsAt, customUnits, valid, onStartChange, onLengthChange } = props
  const { t } = useLingui()
  const everyTwoWeeks = cadence === 'every2weeks'
  const unit = cadence === 'every1day' ? t`days` : cadence === 'every30days' ? t`months` : t`weeks`
  const lengthLabel =
    cadence === 'every1day' ? t`Length in days` : cadence === 'every30days' ? t`Length in months` : t`Length in weeks`

  return (
    <styledEl.CustomFields>
      <DcaStartField value={startsAt} onChange={onStartChange} />
      <styledEl.CustomLengthField
        label={t`Length`}
        inputLabel={lengthLabel}
        value={customUnits ? Number(customUnits) : null}
        suffix={unit}
        step={everyTwoWeeks ? 2 : 1}
        min={everyTwoWeeks ? 4 : 2}
        max={null}
        showStepButtons
        error={everyTwoWeeks && !valid ? { type: 'error', text: t`Enter an even number of weeks, at least 4.` } : null}
        onUserInput={onLengthChange}
      />
    </styledEl.CustomFields>
  )
}
