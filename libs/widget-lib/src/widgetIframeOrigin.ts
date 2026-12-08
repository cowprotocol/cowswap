/**
 * Origins the host may retarget after a redirect.
 * The frame can navigate itself, so this is not every https origin.
 */
const COW_SWAP_HOST = /^(?:[a-z0-9-]+\.)?swap\.cow\.fi$/

export interface WidgetIframeOrigin {
  readonly assigned: string
  current: string
}

/**
 * Points later `postMessage` calls at a redirect target when the message came from this iframe
 * and the origin is allowlisted. A foreign document in the same window is ignored.
 */
export function adoptWidgetIframeOrigin(
  origin: WidgetIframeOrigin,
  source: MessageEventSource | null,
  iframeWindow: Window,
  nextOrigin: string,
): boolean {
  if (source !== iframeWindow) return false
  if (nextOrigin === origin.current) return true
  if (!isAllowlistedWidgetOrigin(nextOrigin, origin.assigned)) return false

  origin.current = nextOrigin

  return true
}

export function createWidgetIframeOrigin(assigned: string): WidgetIframeOrigin {
  return { assigned, current: assigned }
}

export function isAllowlistedWidgetOrigin(origin: string, assignedOrigin: string): boolean {
  if (origin === assignedOrigin) return true

  let parsed: URL

  try {
    parsed = new URL(origin)
  } catch {
    return false
  }

  if (parsed.origin !== origin) return false

  const hostname = parsed.hostname === '[::1]' ? '::1' : parsed.hostname
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1'

  if (isLocal) return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  if (parsed.protocol !== 'https:') return false

  return COW_SWAP_HOST.test(hostname)
}
