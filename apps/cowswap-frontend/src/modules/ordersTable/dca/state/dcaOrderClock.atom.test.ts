import { createStore } from 'jotai'

import { dcaHistoryClockAtom, dcaOrderClockAtom } from './dcaOrderClock.atom'

it('shares a timer across active rows, catches up on resume and leaves history idle', () => {
  jest.useFakeTimers().setSystemTime(100_000)
  const store = createStore()
  const history = store.sub(dcaHistoryClockAtom, jest.fn())
  const first = jest.fn()
  const second = jest.fn()
  const stopFirst = store.sub(dcaOrderClockAtom, first)
  const stopSecond = store.sub(dcaOrderClockAtom, second)
  try {
    expect(jest.getTimerCount()).toBe(1)
    jest.advanceTimersByTime(15_000)
    expect(store.get(dcaOrderClockAtom)).toBe(115)
    expect(first).toHaveBeenCalled()
    expect(second).toHaveBeenCalled()
    stopFirst()
    jest.setSystemTime(201_000)
    window.dispatchEvent(new Event('pageshow'))
    expect(store.get(dcaOrderClockAtom)).toBe(201)
    stopSecond()
    expect(jest.getTimerCount()).toBe(0)
    jest.setSystemTime(305_000)
    const stop = store.sub(dcaOrderClockAtom, jest.fn())
    expect(store.get(dcaOrderClockAtom)).toBe(305)
    stop()
  } finally {
    history()
    jest.useRealTimers()
  }
})
