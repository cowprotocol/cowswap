import { WidgetMethodsEmit, widgetIframeTransport } from '@cowprotocol/widget-lib'

import { listenToIframeReady } from './iframe-ready.utils'

const WIDGET_ORIGIN = 'https://swap.cow.fi'
const READY_MESSAGE = { key: widgetIframeTransport.key, method: WidgetMethodsEmit.READY }

describe('listenToIframeReady', () => {
  let host: HTMLElement
  let onIframeReady: jest.Mock
  let stopListening: () => void

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    onIframeReady = jest.fn()
    stopListening = listenToIframeReady(host, onIframeReady)
  })

  afterEach(() => {
    stopListening()
    host.remove()
  })

  it('calls back for every READY of the same iframe', () => {
    const iframe = mountIframe(host)

    postFrom(iframe.contentWindow, READY_MESSAGE)
    postFrom(iframe.contentWindow, READY_MESSAGE)

    expect(onIframeReady).toHaveBeenCalledTimes(2)
  })

  it('follows the iframe that replaced the first one', () => {
    const replaced = mountIframe(host)
    const replacedWindow = replaced.contentWindow
    replaced.remove()
    const current = mountIframe(host)

    postFrom(replacedWindow, READY_MESSAGE)
    expect(onIframeReady).not.toHaveBeenCalled()

    postFrom(current.contentWindow, READY_MESSAGE)
    expect(onIframeReady).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['another method', { ...READY_MESSAGE, method: WidgetMethodsEmit.ACTIVATE }, WIDGET_ORIGIN],
    ['another transport', { ...READY_MESSAGE, key: 'other' }, WIDGET_ORIGIN],
    ['a non-object payload', 'READY', WIDGET_ORIGIN],
    ['a null payload', null, WIDGET_ORIGIN],
    ['another origin', READY_MESSAGE, 'https://example.com'],
  ])('ignores %s', (_, data, origin) => {
    const iframe = mountIframe(host)

    postFrom(iframe.contentWindow, data, origin)

    expect(onIframeReady).not.toHaveBeenCalled()
  })

  it.each([
    ['accepts', 'http://localhost:3000', 1],
    ['ignores', WIDGET_ORIGIN, 0],
  ])('%s a READY without a source from %s', (_, origin, expectedCalls) => {
    mountIframe(host, origin)

    postFrom(null, READY_MESSAGE, origin)

    expect(onIframeReady).toHaveBeenCalledTimes(expectedCalls)
  })

  it('stops calling back once unsubscribed', () => {
    const iframe = mountIframe(host)

    stopListening()
    postFrom(iframe.contentWindow, READY_MESSAGE)

    expect(onIframeReady).not.toHaveBeenCalled()
  })
})

function mountIframe(host: HTMLElement, origin = WIDGET_ORIGIN): HTMLIFrameElement {
  const iframe = document.createElement('iframe')
  iframe.src = `${origin}/#/widget`
  host.appendChild(iframe)

  return iframe
}

function postFrom(source: Window | null, data: unknown, origin = WIDGET_ORIGIN): void {
  window.dispatchEvent(new MessageEvent('message', { source, data, origin }))
}
