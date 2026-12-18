import { useAtom } from 'jotai'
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
import { dcaDraftAtom } from '../state/dcaDraft.atoms'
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
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const { t, i18n } = useLingui()
  const { startsAt } = draft
  const valid = isValidTwapPartCount(tradeCount)

  useEffect(() => {
    if (!startInPast) return

    setDraft((current) => (current.startsAt === startsAt ? { ...current, startsAt: '' } : current))
  }, [setDraft, startInPast, startsAt])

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
          onChange={(value) =>
            setDraft({ ...draft, cadence: value as DcaCadenceKey, term: null, customUnits: '', startsAt: '' })
          }
        />
      </styledEl.ScheduleRow>
      <DcaDurationFields
        cadence={draft.cadence}
        term={draft.term}
        tradeCount={tradeCount}
        tradePresets={tradePresets}
        widgetDeadline={widgetDeadline}
        valid={valid}
        onTermChange={(term) =>
          setDraft({
            ...draft,
            term,
            startsAt: term === 'custom' ? draft.startsAt : '',
            customUnits: String(tradeCount * (draft.cadence === 'every2weeks' ? 2 : 1)),
          })
        }
      >
        <DcaCustomDuration
          cadence={draft.cadence}
          startsAt={draft.startsAt}
          customUnits={draft.customUnits}
          valid={valid}
          onStartChange={(startsAt) => setDraft((current) => ({ ...current, startsAt }))}
          onLengthChange={(units) => setDraft((current) => ({ ...current, customUnits: units?.toString() ?? '' }))}
        />
      </DcaDurationFields>
      {draft.cadence === 'every30days' && (
        <styledEl.PriceNote>
          <Trans>Trades occur every 30 days. The calendar date can change each month.</Trans>
        </styledEl.PriceNote>
      )}
      {children}
    </scheduleStyles.Schedule>
  )
}
