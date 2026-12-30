import { createStore } from 'jotai'

import { dcaMinuteAtom } from './dcaClock.atom'

it('ticks at the next minute, catches up on resume and stops on unmount', () => {
  const minute = Date.UTC(2030, 0, 1)
  jest.useFakeTimers().setSystemTime(minute + 59000)
  const store = createStore()
  const stop = store.sub(dcaMinuteAtom, () => {})
  try {
    expect(store.get(dcaMinuteAtom)).toBe(minute)
    jest.advanceTimersByTime(1000)
    expect(store.get(dcaMinuteAtom)).toBe(minute + 60000)
    jest.setSystemTime(minute + 185000)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(store.get(dcaMinuteAtom)).toBe(minute + 180000)
  } finally {
    stop()
    const time = store.get(dcaMinuteAtom)
    jest.advanceTimersByTime(60000)
    jest.useRealTimers()
    expect(store.get(dcaMinuteAtom)).toBe(time)
  }
})
