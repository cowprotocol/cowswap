import { IframeTransport } from './IframeTransport'

interface TestPayloadMap {
  PING: { value: string }
  PONG: { value: string }
}

describe('IframeTransport', () => {
  const method = 'PING' as const
  const trustedOrigin = 'https://swap.cow.fi'

  function dispatchMessage({
    data,
    origin = trustedOrigin,
    source = window,
  }: {
    data: unknown
    origin?: string
    source?: MessageEventSource | null
  }): void {
    window.dispatchEvent(new MessageEvent('message', { data, origin, source }))
  }

  it('accepts matching messages from the allowed origin', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const callback = jest.fn()

    transport.listenToMessageFromWindow(window, window, method, callback, trustedOrigin)

    dispatchMessage({
      data: { key: 'test-key', method, value: 'ok' },
    })

    expect(callback).toHaveBeenCalledWith({ key: 'test-key', method, value: 'ok' })
  })

  it('rejects messages from an unexpected origin', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const callback = jest.fn()

    transport.listenToMessageFromWindow(window, window, method, callback, trustedOrigin)

    dispatchMessage({
      data: { key: 'test-key', method, value: 'blocked' },
      origin: 'https://evil.example',
    })

    expect(callback).not.toHaveBeenCalled()
  })

  it('rejects messages from an unexpected source', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const callback = jest.fn()
    const wrongSource = { closed: false } as unknown as Window

    transport.listenToMessageFromWindow(window, window, method, callback, trustedOrigin)

    dispatchMessage({
      data: { key: 'test-key', method, value: 'blocked' },
      source: wrongSource,
    })

    expect(callback).not.toHaveBeenCalled()
  })

  it('accepts messages with an unexpected source in local dev origins', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const callback = jest.fn()
    const localOrigin = 'http://localhost:3000'
    const wrongSource = { closed: false } as unknown as Window

    transport.listenToMessageFromWindow(window, window, method, callback, localOrigin)

    dispatchMessage({
      data: { key: 'test-key', method, value: 'ok' },
      origin: localOrigin,
      source: wrongSource,
    })

    expect(callback).toHaveBeenCalledWith({ key: 'test-key', method, value: 'ok' })
  })

  it('rejects messages with a different transport key', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const callback = jest.fn()

    transport.listenToMessageFromWindow(window, window, method, callback)

    dispatchMessage({
      data: { key: 'other-key', method, value: 'blocked' },
    })

    expect(callback).not.toHaveBeenCalled()
  })

  it('accepts messages from a provided origin override', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const callback = jest.fn()

    transport.listenToMessageFromWindow(window, window, method, callback, 'https://staging.swap.cow.fi')

    dispatchMessage({
      data: { key: 'test-key', method, value: 'ok' },
      origin: 'https://staging.swap.cow.fi',
    })

    expect(callback).toHaveBeenCalledWith({ key: 'test-key', method, value: 'ok' })
  })

  it('posts to the trusted origin by default', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const postMessage = jest.fn()
    const targetWindow = { postMessage } as unknown as Window

    transport.postMessageToWindow(targetWindow, method, { value: 'ok' })

    expect(postMessage).toHaveBeenCalledWith({ key: 'test-key', method, value: 'ok' }, trustedOrigin)
  })

  it('posts to the provided origin', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const postMessage = jest.fn()
    const targetWindow = { postMessage } as unknown as Window

    transport.postMessageToWindow(targetWindow, method, { value: 'ok' }, trustedOrigin)

    expect(postMessage).toHaveBeenCalledWith({ key: 'test-key', method, value: 'ok' }, trustedOrigin)
  })
})

describe('IframeTransport listener cleanup', () => {
  const trustedOrigin = 'https://swap.cow.fi'
  const cleanups: Array<() => void> = []

  afterEach(() => {
    cleanups.splice(0).forEach((cleanup) => cleanup())
  })

  function dispatchMessage({
    data,
    origin = trustedOrigin,
    source = window,
    target = window,
  }: {
    data: unknown
    origin?: string
    source?: MessageEventSource | null
    target?: EventTarget
  }): void {
    target.dispatchEvent(new MessageEvent('message', { data, origin, source }))
  }

  it('removes the registered message listener in stopListeningToMessageFromWindow', () => {
    const transport = new IframeTransport<TestPayloadMap>('cleanup-key')
    const callback = jest.fn()
    const listener = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
    cleanups.push(() => window.removeEventListener('message', listener))

    dispatchMessage({ data: { key: 'cleanup-key', method: 'PING', value: 'before' } })
    expect(callback).toHaveBeenCalledTimes(1)

    transport.stopListeningToMessageFromWindow(window, 'PING', callback)

    dispatchMessage({ data: { key: 'cleanup-key', method: 'PING', value: 'after' } })
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('removes only the specified method listener when the same callback listens to multiple methods', () => {
    const transport = new IframeTransport<TestPayloadMap>('multi-method-key')
    const callback = jest.fn()
    const pingListener = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
    const pongListener = transport.listenToMessageFromWindow(window, window, 'PONG', callback, trustedOrigin)
    cleanups.push(
      () => window.removeEventListener('message', pingListener),
      () => window.removeEventListener('message', pongListener),
    )

    transport.stopListeningToMessageFromWindow(window, 'PING', callback)

    dispatchMessage({ data: { key: 'multi-method-key', method: 'PING', value: 'ignored' } })
    dispatchMessage({ data: { key: 'multi-method-key', method: 'PONG', value: 'received' } })

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith({ key: 'multi-method-key', method: 'PONG', value: 'received' })
  })

  it('keeps other callbacks for the same method active when stopping one callback', () => {
    const transport = new IframeTransport<TestPayloadMap>('multi-cb-key')
    const callbackA = jest.fn()
    const callbackB = jest.fn()
    const listenerA = transport.listenToMessageFromWindow(window, window, 'PING', callbackA, trustedOrigin)
    const listenerB = transport.listenToMessageFromWindow(window, window, 'PING', callbackB, trustedOrigin)
    cleanups.push(
      () => window.removeEventListener('message', listenerA),
      () => window.removeEventListener('message', listenerB),
    )

    transport.stopListeningToMessageFromWindow(window, 'PING', callbackA)

    dispatchMessage({ data: { key: 'multi-cb-key', method: 'PING', value: 'only-b' } })

    expect(callbackA).not.toHaveBeenCalled()
    expect(callbackB).toHaveBeenCalledTimes(1)
  })

  it('scopes listener removal to the provided contentWindow', () => {
    const transport = new IframeTransport<TestPayloadMap>('multi-window-key')
    const otherWindow = new EventTarget() as unknown as Window
    const callback = jest.fn()
    const listenerA = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
    const listenerB = transport.listenToMessageFromWindow(otherWindow, window, 'PING', callback, trustedOrigin)
    cleanups.push(
      () => window.removeEventListener('message', listenerA),
      () => otherWindow.removeEventListener('message', listenerB),
    )

    transport.stopListeningToMessageFromWindow(window, 'PING', callback)

    dispatchMessage({ data: { key: 'multi-window-key', method: 'PING', value: 'from-a' }, target: window })
    dispatchMessage({ data: { key: 'multi-window-key', method: 'PING', value: 'from-b' }, target: otherWindow })

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith({ key: 'multi-window-key', method: 'PING', value: 'from-b' })
  })

  it('removes all duplicate registrations for the same callback and is safe to call repeatedly', () => {
    const transport = new IframeTransport<TestPayloadMap>('dup-key')
    const callback = jest.fn()
    const first = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
    const second = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
    cleanups.push(
      () => window.removeEventListener('message', first),
      () => window.removeEventListener('message', second),
    )

    transport.stopListeningToMessageFromWindow(window, 'PING', callback)
    transport.stopListeningToMessageFromWindow(window, 'PING', callback)
    transport.stopListeningToMessageFromWindow(window, 'PING', jest.fn())

    dispatchMessage({ data: { key: 'dup-key', method: 'PING', value: 'none' } })
    expect(callback).not.toHaveBeenCalled()
  })

  it('supports re-registering after stopListeningToMessageFromWindow without duplicate invocations', () => {
    const transport = new IframeTransport<TestPayloadMap>('reconnect-key')
    const callback = jest.fn()

    for (let i = 0; i < 3; i++) {
      const listener = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
      cleanups.push(() => window.removeEventListener('message', listener))
      transport.stopListeningToMessageFromWindow(window, 'PING', callback)
    }

    const activeListener = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
    cleanups.push(() => window.removeEventListener('message', activeListener))

    dispatchMessage({
      data: { key: 'reconnect-key', method: 'PING', value: 'bad-origin' },
      origin: 'https://evil.example',
    })
    dispatchMessage({ data: { key: 'reconnect-key', method: 'PING', value: 'once' } })

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith({ key: 'reconnect-key', method: 'PING', value: 'once' })
  })

  it('removes only the targeted wrapper in stopListeningWindowListener and ignores mismatched windows', () => {
    const transport = new IframeTransport<TestPayloadMap>('window-listener-key')
    const otherWindow = new EventTarget() as unknown as Window
    const callback = jest.fn()
    const first = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
    const second = transport.listenToMessageFromWindow(window, window, 'PING', callback, trustedOrigin)
    cleanups.push(
      () => window.removeEventListener('message', first),
      () => window.removeEventListener('message', second),
    )

    transport.stopListeningWindowListener(otherWindow, first)
    dispatchMessage({ data: { key: 'window-listener-key', method: 'PING', value: 'both' } })
    expect(callback).toHaveBeenCalledTimes(2)

    transport.stopListeningWindowListener(window, first)
    dispatchMessage({ data: { key: 'window-listener-key', method: 'PING', value: 'only-second' } })
    expect(callback).toHaveBeenCalledTimes(3)

    transport.stopListeningToMessageFromWindow(window, 'PING', callback)
    dispatchMessage({ data: { key: 'window-listener-key', method: 'PING', value: 'none' } })
    expect(callback).toHaveBeenCalledTimes(3)
  })
})
