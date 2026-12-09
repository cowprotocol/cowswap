import { createStore, type Getter } from 'jotai'

import { atomCache } from './atomCache'

describe('atomCache', () => {
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('drops the least recently used keys once a write passes maxSize', () => {
    const now = 10_000
    jest.useFakeTimers()
    jest.setSystemTime(now)

    const cacheAtom = atomCache<{ at: number }>({}, { ttl: 10_000, maxSize: 2, updateLastUsedOnRead: false })
    const store = createStore()

    store.set(cacheAtom, { staleUse: { at: now + 5_000 } })
    jest.setSystemTime(now + 10)
    store.set(cacheAtom, (current) => ({ ...current, middle: { at: 0 } }))
    jest.setSystemTime(now + 20)
    store.set(cacheAtom, (current) => ({ ...current, recent: { at: 0 } }))

    expect(store.get(cacheAtom)).toEqual({ middle: { at: 0 }, recent: { at: 0 } })
  })

  it('drops a key whose last use is already past the ttl', () => {
    jest.useFakeTimers()
    jest.setSystemTime(1_000)

    const cacheAtom = atomCache<string>({}, { ttl: 500, updateLastUsedOnRead: false })
    const store = createStore()

    store.set(cacheAtom, { old: 'old' })
    jest.setSystemTime(1_500)
    store.set(cacheAtom, (current) => ({ ...current, fresh: 'fresh' }))

    expect(store.get(cacheAtom)).toEqual({ fresh: 'fresh' })
  })

  it('sets one timeout for the oldest key and the next only after that key expires', () => {
    jest.useFakeTimers()
    jest.setSystemTime(1_000)
    const setTimeoutSpy = jest.spyOn(window, 'setTimeout')

    const cacheAtom = atomCache<string>({}, { ttl: 1_000, updateLastUsedOnRead: false })
    const store = createStore()
    const unsubscribe = store.sub(cacheAtom, () => undefined)

    store.set(cacheAtom, { oldest: 'oldest' })
    jest.setSystemTime(1_400)
    store.set(cacheAtom, (current) => ({ ...current, middle: 'middle' }))
    jest.setSystemTime(1_700)
    setTimeoutSpy.mockClear()
    store.set(cacheAtom, (current) => ({ ...current, newest: 'newest' }))

    expect(jest.getTimerCount()).toBe(1)
    expect(setTimeoutSpy).toHaveBeenCalledTimes(1)
    expect(setTimeoutSpy.mock.calls[0]?.[1]).toBe(300)

    jest.advanceTimersByTime(299)
    expect(store.get(cacheAtom)).toEqual({ middle: 'middle', newest: 'newest', oldest: 'oldest' })

    setTimeoutSpy.mockClear()
    jest.advanceTimersByTime(1)

    expect(store.get(cacheAtom)).toEqual({ middle: 'middle', newest: 'newest' })
    expect(jest.getTimerCount()).toBe(1)
    expect(setTimeoutSpy).toHaveBeenCalledTimes(1)
    expect(setTimeoutSpy.mock.calls[0]?.[1]).toBe(400)

    jest.advanceTimersByTime(400)
    expect(store.get(cacheAtom)).toEqual({ newest: 'newest' })
    expect(jest.getTimerCount()).toBe(1)

    jest.advanceTimersByTime(300)
    expect(store.get(cacheAtom)).toEqual({})
    expect(jest.getTimerCount()).toBe(0)

    unsubscribe()
    setTimeoutSpy.mockRestore()
  })

  it('schedules remaining keys after remount when earlier keys already expired', () => {
    jest.useFakeTimers()
    jest.setSystemTime(1_000)
    const setTimeoutSpy = jest.spyOn(window, 'setTimeout')

    const cacheAtom = atomCache<string>({}, { ttl: 1_000, updateLastUsedOnRead: false })
    const store = createStore()
    let unsubscribe = store.sub(cacheAtom, () => undefined)

    store.set(cacheAtom, { first: 'first' })
    jest.setSystemTime(1_400)
    store.set(cacheAtom, (current) => ({ ...current, second: 'second' }))

    unsubscribe()
    expect(jest.getTimerCount()).toBe(0)

    jest.setSystemTime(2_100)
    setTimeoutSpy.mockClear()
    unsubscribe = store.sub(cacheAtom, () => undefined)

    expect(store.get(cacheAtom)).toEqual({ second: 'second' })
    expect(jest.getTimerCount()).toBe(1)
    expect(setTimeoutSpy).toHaveBeenCalledTimes(1)
    expect(setTimeoutSpy.mock.calls[0]?.[1]).toBe(300)

    jest.advanceTimersByTime(300)
    expect(store.get(cacheAtom)).toEqual({})
    expect(jest.getTimerCount()).toBe(0)

    unsubscribe()
    setTimeoutSpy.mockRestore()
  })

  it('keeps a rewritten key ahead of one that was used earlier', () => {
    jest.useFakeTimers()
    jest.setSystemTime(1_000)

    const cacheAtom = atomCache<string>({}, { ttl: 1_000, updateLastUsedOnRead: false })
    const store = createStore()
    const unsubscribe = store.sub(cacheAtom, () => undefined)

    store.set(cacheAtom, { first: 'first' })
    jest.setSystemTime(1_200)
    store.set(cacheAtom, (current) => ({ ...current, second: 'second' }))
    jest.setSystemTime(1_500)
    store.set(cacheAtom, (current) => ({ ...current, first: 'refreshed' }))

    jest.advanceTimersByTime(700)

    expect(store.get(cacheAtom)).toEqual({ first: 'refreshed' })

    jest.advanceTimersByTime(300)
    expect(store.get(cacheAtom)).toEqual({})

    unsubscribe()
  })

  it('does not refresh lastUsed when a key is read and updateLastUsedOnRead is off', () => {
    jest.useFakeTimers()
    jest.setSystemTime(2_000)

    const cacheAtom = atomCache<string>({}, { ttl: 1_000, maxSize: 2, updateLastUsedOnRead: false })
    const store = createStore()
    const unsubscribe = store.sub(cacheAtom, () => undefined)
    const read = reader(store)

    store.set(cacheAtom, { oldest: 'oldest' })
    jest.setSystemTime(2_400)
    store.set(cacheAtom, (current) => ({ ...current, newer: 'newer' }))
    jest.setSystemTime(2_700)
    cacheAtom.readKey(read, 'oldest')
    jest.setSystemTime(2_900)
    store.set(cacheAtom, (current) => ({ ...current, newest: 'newest' }))

    expect(store.get(cacheAtom)).toEqual({ newer: 'newer', newest: 'newest' })

    unsubscribe()
  })

  it('refreshes lastUsed when a key is read and updateLastUsedOnRead is on', () => {
    jest.useFakeTimers()
    jest.setSystemTime(3_000)
    const setTimeoutSpy = jest.spyOn(window, 'setTimeout')

    const cacheAtom = atomCache<string>({}, { ttl: 1_000, maxSize: 2, updateLastUsedOnRead: true })
    const store = createStore()
    const unsubscribe = store.sub(cacheAtom, () => undefined)
    const read = reader(store)

    store.set(cacheAtom, { oldest: 'oldest' })
    jest.setSystemTime(3_400)
    store.set(cacheAtom, (current) => ({ ...current, newer: 'newer' }))
    jest.setSystemTime(3_700)
    setTimeoutSpy.mockClear()
    expect(cacheAtom.readKey(read, 'oldest')).toBe('oldest')

    expect(jest.getTimerCount()).toBe(1)
    expect(setTimeoutSpy).toHaveBeenCalledTimes(1)
    expect(setTimeoutSpy.mock.calls[0]?.[1]).toBe(700)

    jest.setSystemTime(3_900)
    store.set(cacheAtom, (current) => ({ ...current, newest: 'newest' }))

    expect(store.get(cacheAtom)).toEqual({ newest: 'newest', oldest: 'oldest' })

    jest.advanceTimersByTime(800)
    expect(store.get(cacheAtom)).toEqual({ newest: 'newest' })

    jest.advanceTimersByTime(200)
    expect(store.get(cacheAtom)).toEqual({})

    unsubscribe()
    setTimeoutSpy.mockRestore()
  })
})

function reader(store: { get: Getter }): Getter {
  return (atom) => store.get(atom)
}
