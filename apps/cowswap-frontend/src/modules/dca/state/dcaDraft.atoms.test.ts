import { createStore } from 'jotai'

import { dcaDispatchAtom, dcaLimitAtom, dcaScheduleDraftAtom } from './dcaDraft.atoms'

it('keeps schedule and price edits independent', () => {
  const store = createStore()
  const onSchedule = jest.fn()
  const onLimit = jest.fn()
  store.sub(dcaScheduleDraftAtom, onSchedule)
  store.sub(dcaLimitAtom, onLimit)
  const limit = {
    pairKey: 'USDC/WETH',
    kind: 'custom',
    source: 'token',
    priceProtectionKind: 'cap',
    value: '2000',
  } as const
  store.set(dcaDispatchAtom, { type: 'limitChanged', limit })
  expect(onSchedule).not.toHaveBeenCalled()
  store.set(dcaDispatchAtom, { type: 'cadenceChanged', cadence: 'every2weeks' })
  store.set(dcaDispatchAtom, { type: 'durationPresetChanged', durationPreset: 'custom', numOfParts: 6 })
  expect(store.get(dcaScheduleDraftAtom).customDurationInput).toBe('12')
  expect(onLimit).toHaveBeenCalledTimes(1)
  expect(store.get(dcaLimitAtom)).toBe(limit)
})

it('only clears the scheduled start that expired', () => {
  const store = createStore()
  const startDateInput = '2030-01-02T10:00'
  store.set(dcaDispatchAtom, { type: 'startChanged', startDateInput })
  store.set(dcaDispatchAtom, { type: 'startExpired', startDateInput: '2030-01-01T10:00' })
  expect(store.get(dcaScheduleDraftAtom).startDateInput).toBe(startDateInput)
  store.set(dcaDispatchAtom, { type: 'startExpired', startDateInput })
  expect(store.get(dcaScheduleDraftAtom).startDateInput).toBe('')
})

it('resets custom length and start when changing cadence', () => {
  const store = createStore()
  store.set(dcaDispatchAtom, { type: 'durationPresetChanged', durationPreset: 'custom', numOfParts: 7 })
  store.set(dcaDispatchAtom, { type: 'customDurationChanged', customDurationInput: '9' })
  store.set(dcaDispatchAtom, { type: 'startChanged', startDateInput: '2030-01-02T10:00' })
  expect(store.get(dcaScheduleDraftAtom).customDurationInput).toBe('9')
  store.set(dcaDispatchAtom, { type: 'cadenceChanged', cadence: 'every1week' })
  expect(store.get(dcaScheduleDraftAtom)).toEqual({
    cadence: 'every1week',
    durationPreset: null,
    customDurationInput: '',
    startDateInput: '',
  })
})

it.each([
  ['', 4, 4],
  ['', 5, 'custom'],
  ['2030-01-02T10:00', 4, 'custom'],
] as const)('preserves start "%s" when switching to %i weekly buys', (startDateInput, weeks, durationPreset) => {
  const store = createStore()
  store.set(dcaDispatchAtom, { type: 'startChanged', startDateInput })
  store.set(dcaDispatchAtom, { type: 'weeklyScheduleSelected', weeks })
  expect(store.get(dcaScheduleDraftAtom)).toEqual({
    cadence: 'every1week',
    durationPreset,
    customDurationInput: String(weeks),
    startDateInput,
  })
})
