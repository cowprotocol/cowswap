import { WidgetMethodsEmit, widgetIframeTransport } from '@cowprotocol/widget-lib'

const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '[::1]']

/**
 * Calls back for every document that comes up in the widget iframe inside `host`.
 *
 * The iframe is looked up per message, because the SDK replaces it when the EVM provider changes.
 */
export function listenToIframeReady(host: HTMLElement, onIframeReady: () => void): () => void {
  const listener = (event: MessageEvent<unknown>): void => {
    const iframe = host.querySelector('iframe')

    if (!iframe || !isReadyMessage(event.data)) return

    const { origin, hostname } = new URL(iframe.src)

    if (event.origin !== origin) return
    // Some local dev setups deliver a null or non-matching `source`; `IframeTransport` allows it there too.
    if (event.source !== iframe.contentWindow && !LOCAL_HOSTNAMES.includes(hostname)) return

    onIframeReady()
  }

  window.addEventListener('message', listener)

  return () => window.removeEventListener('message', listener)
}

function isReadyMessage(data: unknown): boolean {
  return (
    typeof data === 'object' &&
    data !== null &&
    'key' in data &&
    'method' in data &&
    data.key === widgetIframeTransport.key &&
    data.method === WidgetMethodsEmit.READY
  )
}
