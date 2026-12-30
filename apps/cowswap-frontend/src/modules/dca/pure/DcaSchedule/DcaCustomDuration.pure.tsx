import { type ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaSchedule.styled'
import { DcaStartField } from './DcaStartField.pure'

import { DCA_CADENCES, type DcaCadenceKey } from '../../utils/dcaSchedule.utils'

interface DcaCustomDurationProps {
  cadence: DcaCadenceKey
  startDateInput: string
  customDurationInput: string
  valid: boolean
  onStartChange(value: string): void
  onCustomDurationChange(units: number | null): void
}

export function DcaCustomDuration(props: DcaCustomDurationProps): ReactNode {
  const { cadence, startDateInput, customDurationInput, valid, onStartChange, onCustomDurationChange } = props
  const { t } = useLingui()
  const { unitsPerPart } = DCA_CADENCES[cadence]
  const unit = cadence === 'every1day' ? t`days` : cadence === 'every30days' ? t`months` : t`weeks`
  const lengthLabel =
    cadence === 'every1day' ? t`Length in days` : cadence === 'every30days' ? t`Length in months` : t`Length in weeks`

  return (
    <styledEl.CustomFields>
      <DcaStartField value={startDateInput} onChange={onStartChange} />
      <styledEl.CustomLengthField
        label={t`Length`}
        inputLabel={lengthLabel}
        value={customDurationInput ? Number(customDurationInput) : null}
        suffix={unit}
        step={unitsPerPart}
        min={2 * unitsPerPart}
        max={null}
        showStepButtons
        error={
          unitsPerPart === 2 && !valid ? { type: 'error', text: t`Enter an even number of weeks, at least 4.` } : null
        }
        onUserInput={onCustomDurationChange}
      />
    </styledEl.CustomFields>
  )
}
