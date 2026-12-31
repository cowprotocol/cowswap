import { getRepeatDraft } from './dcaRepeat.utils'
import { getDcaNumberOfParts } from './dcaSchedule.utils'

describe('getRepeatDraft', () => {
  it('restores a preset with fresh timing and price protection', () => {
    expect(getRepeatDraft({ n: 13, t: 604800, span: 0 })).toEqual({
      cadence: 'every1week',
      durationPreset: 13,
      customDurationInput: '13',
      startDateInput: '',
      limit: null,
    })
  })
  it('round trips a custom two-week cadence without confusing weeks with parts', () => {
    const draft = getRepeatDraft({ n: 5, t: 1209600, span: 1209600 })
    expect(draft).toMatchObject({ durationPreset: 'custom', customDurationInput: '10' })
    expect(draft && getDcaNumberOfParts(draft)).toBe(5)
  })
  it.each([
    { n: 3, t: 3600, span: 0 },
    { n: 3, t: 86400, span: 3600 },
    { n: 1, t: 86400, span: 0 },
  ])('rejects unsupported schedules %o', (terms) => {
    expect(getRepeatDraft(terms)).toBeUndefined()
  })
})
