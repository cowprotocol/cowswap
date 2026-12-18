const WIDGET_MESSAGE_KEY = 'cowSwapWidget'

const bufferedWidgetMessages: MessageEvent[] = []

export function drainEarlyWidgetMessages(): MessageEvent[] {
  window.removeEventListener('message', bufferWidgetMessage)
  return bufferedWidgetMessages.splice(0)
}

/**
 * Starts listening in the entry module, which evaluates before the iframe `load` event.
 * The widget listener itself lives in a dynamically imported chunk that does not block `load`.
 */
export function installEarlyWidgetMessageBuffer(): void {
  window.addEventListener('message', bufferWidgetMessage)
}

function bufferWidgetMessage(event: MessageEvent): void {
  if (!isWidgetMessage(event)) return

  bufferedWidgetMessages.push(event)
}

function isWidgetMessage(event: MessageEvent): boolean {
  const data: unknown = event.data

  if (!data || typeof data !== 'object' || !('key' in data) || !('method' in data)) return false

  const envelope = data as { key: unknown; method: unknown }

  return envelope.key === WIDGET_MESSAGE_KEY && typeof envelope.method === 'string'
}

installEarlyWidgetMessageBuffer()
