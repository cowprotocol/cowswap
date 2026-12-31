import { atom } from 'jotai'
import { selectAtom } from 'jotai/utils'

import { DCA_CADENCES, type DcaCadenceKey } from '../utils/dcaSchedule.utils'

import type { DcaPriceProtectionDraft } from '../dcaPrice.types'

export interface DcaDraft {
  cadence: DcaCadenceKey
  durationPreset: number | 'custom' | null
  customDurationInput: string
  startDateInput: string
  limit: DcaPriceProtectionDraft | null
}

const dcaDraftAtom = atom<DcaDraft>({
  cadence: 'every1day',
  durationPreset: null,
  customDurationInput: '',
  startDateInput: '',
  limit: null,
})

export const dcaCadenceAtom = atom((get) => get(dcaDraftAtom).cadence)
export const dcaTimeIntervalMsAtom = atom((get) => DCA_CADENCES[get(dcaCadenceAtom)].intervalMs)
export const dcaLimitAtom = atom((get) => get(dcaDraftAtom).limit)
export const dcaScheduleDraftAtom = selectAtom(
  dcaDraftAtom,
  ({ cadence, durationPreset, customDurationInput, startDateInput }) => ({
    cadence,
    durationPreset,
    customDurationInput,
    startDateInput,
  }),
  (a, b) =>
    a.cadence === b.cadence &&
    a.durationPreset === b.durationPreset &&
    a.customDurationInput === b.customDurationInput &&
    a.startDateInput === b.startDateInput,
)

type DcaDraftEvent =
  | { type: 'planRepeated'; draft: DcaDraft }
  | { type: 'cadenceChanged'; cadence: DcaCadenceKey }
  | { type: 'durationPresetChanged'; durationPreset: number | 'custom'; numOfParts: number }
  | { type: 'startChanged'; startDateInput: string }
  | { type: 'startExpired'; startDateInput: string }
  | { type: 'customDurationChanged'; customDurationInput: string }
  | { type: 'limitChanged'; limit: DcaPriceProtectionDraft | null }
  | { type: 'weeklyScheduleSelected'; weeks: number }

function changeDurationPreset(draft: DcaDraft, durationPreset: number | 'custom', numOfParts: number): DcaDraft {
  return {
    ...draft,
    durationPreset,
    startDateInput: durationPreset === 'custom' ? draft.startDateInput : '',
    customDurationInput: String(numOfParts * DCA_CADENCES[draft.cadence].unitsPerPart),
  }
}

function dcaDraftReducer(draft: DcaDraft, event: DcaDraftEvent): DcaDraft {
  switch (event.type) {
    case 'planRepeated':
      return event.draft
    case 'cadenceChanged':
      return { ...draft, cadence: event.cadence, durationPreset: null, customDurationInput: '', startDateInput: '' }
    case 'durationPresetChanged':
      return changeDurationPreset(draft, event.durationPreset, event.numOfParts)
    case 'startChanged':
      return { ...draft, startDateInput: event.startDateInput }
    case 'startExpired':
      return draft.startDateInput === event.startDateInput ? { ...draft, startDateInput: '' } : draft
    case 'customDurationChanged':
      return { ...draft, customDurationInput: event.customDurationInput }
    case 'limitChanged':
      return { ...draft, limit: event.limit }
    case 'weeklyScheduleSelected':
      return selectWeeklySchedule(draft, event.weeks)
  }
}

function selectWeeklySchedule(draft: DcaDraft, weeks: number): DcaDraft {
  const durationPreset = !draft.startDateInput && DCA_CADENCES.every1week.partPresets.includes(weeks) ? weeks : 'custom'
  return { ...draft, cadence: 'every1week', durationPreset, customDurationInput: String(weeks) }
}

export const dcaDispatchAtom = atom(null, (get, set, event: DcaDraftEvent) => {
  set(dcaDraftAtom, dcaDraftReducer(get(dcaDraftAtom), event))
})
