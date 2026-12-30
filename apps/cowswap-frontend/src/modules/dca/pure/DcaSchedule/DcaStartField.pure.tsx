import { useAtomValue } from 'jotai'
import { memo, type ReactNode, useCallback, useId, useRef } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaSchedule.styled'

import { dcaMinuteAtom } from '../../state/dcaClock.atom'
import { dcaStartExpiryEffectAtom } from '../../state/dcaStartExpiry.atoms'
import { DCA_START_FORMAT } from '../../utils/dcaSchedule.utils'

interface DcaStartFieldProps {
  value: string
  onChange(value: string): void
}

export const DcaStartField = memo(function DcaStartField(props: DcaStartFieldProps): ReactNode {
  const { value, onChange } = props
  const { i18n } = useLingui()
  const inputId = useId()
  const dateInput = useRef<HTMLInputElement>(null)
  useAtomValue(dcaStartExpiryEffectAtom)
  const localTimeMs = useAtomValue(dcaMinuteAtom)
  const start = new Date(value ? Date.parse(value) : localTimeMs)
  const formatted = Number.isNaN(start.getTime()) ? '—' : start.toLocaleString(i18n.locale, DCA_START_FORMAT)

  const openPicker = useCallback(() => {
    const input = dateInput.current
    if (!input) return
    input.min = getMinimumLocalStart(Date.now() / 1000)

    try {
      if (input.showPicker) {
        input.showPicker()
        return
      }
    } catch {
      // Restricted iframes can block showPicker().
    }

    input.focus()
  }, [])

  return (
    <styledEl.CustomStartField>
      <label id={inputId + '-label'} htmlFor={inputId}>
        <Trans>Starts (your time)</Trans>
      </label>
      <styledEl.StartControls>
        <styledEl.StartDate>
          <input
            ref={dateInput}
            id={inputId}
            type="datetime-local"
            tabIndex={-1}
            value={value}
            min={getMinimumLocalStart(localTimeMs / 1000)}
            onChange={({ currentTarget }) => {
              const next = currentTarget.value
              if (!next || (currentTarget.validity.valid && Date.parse(next) > Date.now())) onChange(next)
            }}
          />
          <button
            id={inputId + '-value'}
            type="button"
            aria-labelledby={inputId + '-label ' + inputId + '-value'}
            onClick={openPicker}
          >
            {formatted}
          </button>
        </styledEl.StartDate>
        <styledEl.ResetStart type="button" aria-pressed={!value} onClick={() => onChange('')}>
          <Trans>Now</Trans>
        </styledEl.ResetStart>
      </styledEl.StartControls>
    </styledEl.CustomStartField>
  )
})

function getMinimumLocalStart(timestampSeconds: number): string {
  const nextMinute = new Date((Math.floor(timestampSeconds / 60) + 1) * 60_000)
  return new Date(nextMinute.getTime() - nextMinute.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}
