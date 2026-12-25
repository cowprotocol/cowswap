import { widgetIframeTransport } from '@cowprotocol/widget-lib'

import { drainEarlyWidgetMessages, installEarlyWidgetMessageBuffer } from './earlyWidgetMessages'

function postAndWait(data: unknown): Promise<void> {
  return new Promise((resolve) => {
    window.addEventListener(
      'message',
      () => {
        resolve()
      },
      { once: true },
    )
    window.postMessage(data, window.location.origin)
  })
}

describe('earlyWidgetMessages', () => {
  afterEach(() => {
    drainEarlyWidgetMessages()
  })

  it('returns widget messages posted before the app listener exists', async () => {
    installEarlyWidgetMessageBuffer()

    await postAndWait({ key: widgetIframeTransport.key, method: 'UPDATE_PARAMS', appParams: {} })
    await postAndWait({ key: 'other', method: 'UPDATE_PARAMS' })

    const drained = drainEarlyWidgetMessages()

    expect(drained).toHaveLength(1)
    expect(drained[0]?.data).toMatchObject({ method: 'UPDATE_PARAMS' })
  })

  it('stops buffering after drain', async () => {
    installEarlyWidgetMessageBuffer()
    drainEarlyWidgetMessages()

    await postAndWait({ key: widgetIframeTransport.key, method: 'UPDATE_PARAMS' })

    expect(drainEarlyWidgetMessages()).toHaveLength(0)
  })
})
