import { createStore } from 'jotai'

import { dcaDispatchAtom, dcaScheduleDraftAtom } from './dcaDraft.atoms'
import { dcaStartExpiryEffectAtom } from './dcaStartExpiry.atoms'

jest.mock('./dcaBatch.atoms', () => ({
  dcaBatchScheduleAtom: jest
    .requireActual('jotai')
    .atom({ nextBatch: Date.UTC(2030, 0, 1, 9, 5) / 1000, intervalSeconds: 300 }),
}))

it('resets to Now at the aligned batch only while the custom start field is mounted', () => {
  const startsAt = '2030-01-01T09:03Z'
  jest.useFakeTimers().setSystemTime(Date.UTC(2030, 0, 1, 9, 2))
  const store = createStore()
  store.set(dcaDispatchAtom, { type: 'startChanged', startsAt })
  const stop = store.sub(dcaStartExpiryEffectAtom, () => {})
  try {
    jest.advanceTimersByTime(60000)
    expect(store.get(dcaScheduleDraftAtom).startsAt).toBe(startsAt)
    jest.advanceTimersByTime(120000)
    expect(store.get(dcaScheduleDraftAtom).startsAt).toBe('')
  } finally {
    stop()
    jest.useRealTimers()
  }
  store.set(dcaDispatchAtom, { type: 'startChanged', startsAt })
  expect(store.get(dcaScheduleDraftAtom).startsAt).toBe(startsAt)
})
