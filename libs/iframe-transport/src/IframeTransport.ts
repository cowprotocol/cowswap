import { WindowListener } from './types'

// @ts-ignore
type AbstractRecord = Record<unknown, unknown>

const DEFAULT_ORIGIN = 'https://swap.cow.fi'

interface EventData {
  key: string
  method: string
}

type MessageCallback = (payload: never) => void

interface RegisteredListenerEntry<T> {
  callback: MessageCallback
  method: T
}

export class IframeTransport<MethodsEmitPayloadMap extends AbstractRecord> {
  private readonly methodListeners = new WeakMap<
    Window,
    Map<keyof MethodsEmitPayloadMap, WeakMap<MessageCallback, Set<WindowListener>>>
  >()
  private readonly listenerEntries = new WeakMap<WindowListener, RegisteredListenerEntry<keyof MethodsEmitPayloadMap>>()

  constructor(public readonly key: string) {}

  postMessageToWindow<T extends keyof MethodsEmitPayloadMap>(
    contentWindow: Window,
    method: T,
    payload: MethodsEmitPayloadMap[T],
    targetOrigin = DEFAULT_ORIGIN,
  ): void {
    const data = typeof payload === 'object' ? payload : {}
    const postPayload = {
      key: this.key,
      method,
      ...data,
    }
    contentWindow.postMessage(postPayload, targetOrigin)
  }

  listenToMessageFromWindow<T extends keyof MethodsEmitPayloadMap>(
    contentWindow: Window,
    targetWindow: Window,
    method: T,
    callback: (payload: MethodsEmitPayloadMap[T]) => void,
    trustedOrigin = DEFAULT_ORIGIN,
  ): (payload: MessageEvent<unknown>) => void {
    const listener = (event: MessageEvent<unknown>): void => {
      if (!isEventData(event.data) || event.data.key !== this.key || event.data.method !== method) {
        return
      }

      if (!event.source || event.source !== targetWindow) {
        const isLocalEnv = isLocalEnvOrigin(event.origin) || isLocalEnvOrigin(trustedOrigin)

        if (!isLocalEnv) {
          logWidget('Rejected message due to source mismatch', {
            key: this.key,
            method,
            actualSource: event.source,
            expectedSource: targetWindow,
          })
          return
        }

        // Some local dev setups can deliver MessageEvents with a null `source` or a WindowProxy that doesn't compare
        // strictly equal, even though origin + payload match. Allow it locally to avoid breaking iframe transports.
        logWidget('Non-matching or missing message source. Continuing due to local env.', {
          key: this.key,
          method,
          actualSource: event.source,
          expectedSource: targetWindow,
        })
      }

      if (event.origin !== trustedOrigin) {
        logWidget('Rejected message due to origin mismatch', {
          key: this.key,
          method,
          actualOrigin: event.origin,
          trustedOrigin,
        })
        return
      }

      callback(event.data as MethodsEmitPayloadMap[T])
    }

    contentWindow.addEventListener('message', listener)
    this.trackListener(contentWindow, method, callback, listener)

    return listener
  }

  stopListeningToMessageFromWindow<T extends keyof MethodsEmitPayloadMap>(
    contentWindow: Window,
    method: T,
    callback: (payload: MethodsEmitPayloadMap[T]) => void,
  ): void {
    const callbackListeners = this.methodListeners.get(contentWindow)?.get(method)
    const registeredListeners = callbackListeners?.get(callback)

    if (!registeredListeners) return

    for (const listener of registeredListeners) {
      contentWindow.removeEventListener('message', listener)
      this.listenerEntries.delete(listener)
    }

    callbackListeners?.delete(callback)
  }

  stopListeningWindowListener(contentWindow: Window, callback: WindowListener): void {
    contentWindow.removeEventListener('message', callback)

    const entry = this.listenerEntries.get(callback)
    if (!entry) return

    const callbackListeners = this.methodListeners.get(contentWindow)?.get(entry.method)
    const registeredListeners = callbackListeners?.get(entry.callback)

    if (!registeredListeners?.delete(callback)) return

    if (registeredListeners.size === 0) {
      callbackListeners?.delete(entry.callback)
    }

    this.listenerEntries.delete(callback)
  }

  private trackListener(
    contentWindow: Window,
    method: keyof MethodsEmitPayloadMap,
    callback: MessageCallback,
    listener: WindowListener,
  ): void {
    let windowListeners = this.methodListeners.get(contentWindow)
    if (!windowListeners) {
      windowListeners = new Map()
      this.methodListeners.set(contentWindow, windowListeners)
    }

    let callbackListeners = windowListeners.get(method)
    if (!callbackListeners) {
      callbackListeners = new WeakMap()
      windowListeners.set(method, callbackListeners)
    }

    let registeredListeners = callbackListeners.get(callback)
    if (!registeredListeners) {
      registeredListeners = new Set()
      callbackListeners.set(callback, registeredListeners)
    }

    registeredListeners.add(listener)
    this.listenerEntries.set(listener, { method, callback })
  }
}

export function isLocalEnvOrigin(origin: string): boolean {
  try {
    const { hostname } = new URL(origin)

    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname === '[::1]'
  } catch {
    return false
  }
}

function isEventData(obj: unknown): obj is EventData {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'key' in obj &&
    'method' in obj &&
    typeof obj.key === 'string' &&
    typeof obj.method === 'string'
  )
}

function logWidget(...args: unknown[]): void {
  if (process.env['NODE_ENV'] === 'test') return

  console.debug('%c [COW][Widget]', 'font-weight: bold; color: #ff0000', ...args)
}
