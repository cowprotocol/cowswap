import { createStore } from 'jotai'

import {
  dcaScheduleDraftAtom,
  setDcaDurationAtom,
  setDcaLimitAtom,
  setDcaCadenceAtom,
  dcaLimitAtom,
} from './dcaDraft.atoms'

it('keeps schedule and price edits independent', () => {
  const store = createStore()
  const schedule = store.get(dcaScheduleDraftAtom)
  const limit = { pair: 'USDC/WETH', side: 'cap', value: '2000' } as const
  store.set(setDcaLimitAtom, limit)
  expect(store.get(dcaScheduleDraftAtom)).toBe(schedule)
  store.set(setDcaCadenceAtom, 'every2weeks')
  store.set(setDcaDurationAtom, { term: 'custom', tradeCount: 6 })
  expect(store.get(dcaScheduleDraftAtom).customUnits).toBe('12')
  expect(store.get(dcaLimitAtom)).toBe(limit)
})

it('only clears the scheduled start that expired', () => {
  const store = createStore()
  const startsAt = '2030-01-02T10:00'
  store.set(setDcaDurationAtom, { startsAt })
  store.set(setDcaDurationAtom, { expiredStart: '2030-01-01T10:00' })
  expect(store.get(dcaScheduleDraftAtom).startsAt).toBe(startsAt)
  store.set(setDcaDurationAtom, { expiredStart: startsAt })
  expect(store.get(dcaScheduleDraftAtom).startsAt).toBe('')
})
