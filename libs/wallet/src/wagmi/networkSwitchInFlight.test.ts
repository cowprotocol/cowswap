import {
  isNetworkSwitchPendingFor,
  subscribeNetworkSwitchSettled,
  withNetworkSwitchInFlight,
} from './networkSwitchInFlight'

import type { CaipNetworkId } from '@reown/appkit-common'

const PLASMA: CaipNetworkId = 'eip155:9745'
const SOLANA: CaipNetworkId = 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'

function deferred(): { promise: Promise<void>; resolve: () => void; reject: (error: Error) => void } {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}

describe('withNetworkSwitchInFlight', () => {
  it('reports the target as pending only while the switch runs', async () => {
    const { promise, resolve } = deferred()

    const switching = withNetworkSwitchInFlight(PLASMA, () => promise)
    expect(isNetworkSwitchPendingFor(PLASMA)).toBe(true)

    resolve()
    await switching

    expect(isNetworkSwitchPendingFor(PLASMA)).toBe(false)
  })

  it('holds back only the chain it is waiting for', async () => {
    const { promise, resolve } = deferred()

    const switching = withNetworkSwitchInFlight(PLASMA, () => promise)

    expect(isNetworkSwitchPendingFor(SOLANA)).toBe(false)

    resolve()
    await switching
  })

  it('stops reporting a switch the wallet refused', async () => {
    const rejection = new Error('User rejected the request')
    const { promise, reject } = deferred()

    const switching = withNetworkSwitchInFlight(PLASMA, () => promise)
    reject(rejection)

    await expect(switching).rejects.toBe(rejection)
    expect(isNetworkSwitchPendingFor(PLASMA)).toBe(false)
  })

  it('passes the result through', async () => {
    await expect(withNetworkSwitchInFlight(PLASMA, () => Promise.resolve('switched'))).resolves.toBe('switched')
  })

  it('hands the slot to the newer switch when an older one never answers', async () => {
    const listener = jest.fn()
    const unanswered = deferred()
    const answered = deferred()
    const unsubscribe = subscribeNetworkSwitchSettled(listener)

    void withNetworkSwitchInFlight(PLASMA, () => unanswered.promise)
    const switching = withNetworkSwitchInFlight(SOLANA, () => answered.promise)

    // The wallet never answered the first prompt, so it must not keep holding Plasma back
    expect(isNetworkSwitchPendingFor(PLASMA)).toBe(false)
    expect(isNetworkSwitchPendingFor(SOLANA)).toBe(true)

    answered.resolve()
    await switching

    expect(isNetworkSwitchPendingFor(SOLANA)).toBe(false)
    expect(listener).toHaveBeenCalledTimes(1)

    unanswered.resolve()
    unsubscribe()
  })

  it('does not settle on behalf of the switch that replaced it', async () => {
    const listener = jest.fn()
    const replaced = deferred()
    const unsubscribe = subscribeNetworkSwitchSettled(listener)

    const switching = withNetworkSwitchInFlight(PLASMA, () => replaced.promise)
    void withNetworkSwitchInFlight(SOLANA, () => new Promise<void>(() => undefined))

    replaced.resolve()
    await switching

    expect(listener).not.toHaveBeenCalled()
    expect(isNetworkSwitchPendingFor(SOLANA)).toBe(true)

    unsubscribe()
  })
})

describe('subscribeNetworkSwitchSettled', () => {
  it('notifies once the switch settles', async () => {
    const listener = jest.fn()
    const { promise, resolve } = deferred()
    const unsubscribe = subscribeNetworkSwitchSettled(listener)

    const switching = withNetworkSwitchInFlight(PLASMA, () => promise)
    expect(listener).not.toHaveBeenCalled()

    resolve()
    await switching

    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })

  it('notifies after a rejected switch too, which is when AppKit has reverted', async () => {
    const listener = jest.fn()
    const unsubscribe = subscribeNetworkSwitchSettled(listener)

    await expect(withNetworkSwitchInFlight(PLASMA, () => Promise.reject(new Error('nope')))).rejects.toThrow()

    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })

  it('stops notifying once unsubscribed', async () => {
    const listener = jest.fn()
    const unsubscribe = subscribeNetworkSwitchSettled(listener)

    unsubscribe()
    await withNetworkSwitchInFlight(PLASMA, () => Promise.resolve())

    expect(listener).not.toHaveBeenCalled()
  })
})
