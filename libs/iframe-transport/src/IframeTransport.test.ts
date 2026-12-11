import { IframeTransport } from './IframeTransport'

interface TestPayloadMap {
  PING: { value: string }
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

  it('falls back to the default origin when a getter returns undefined', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const callback = jest.fn()

    transport.listenToMessageFromWindow(window, window, method, callback, () => undefined)

    dispatchMessage({
      data: { key: 'test-key', method, value: 'ok' },
    })

    expect(callback).toHaveBeenCalledWith({ key: 'test-key', method, value: 'ok' })
  })

  it('reads a trusted-origin getter when the message arrives', () => {
    const transport = new IframeTransport<TestPayloadMap>('test-key')
    const callback = jest.fn()
    let origin = trustedOrigin

    transport.listenToMessageFromWindow(window, window, method, callback, () => origin)

    dispatchMessage({
      data: { key: 'test-key', method, value: 'first' },
    })
    origin = 'https://dev.swap.cow.fi'
    dispatchMessage({
      data: { key: 'test-key', method, value: 'second' },
      origin: 'https://dev.swap.cow.fi',
    })

    expect(callback).toHaveBeenNthCalledWith(1, { key: 'test-key', method, value: 'first' })
    expect(callback).toHaveBeenNthCalledWith(2, { key: 'test-key', method, value: 'second' })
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
