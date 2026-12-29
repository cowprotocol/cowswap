import { JSX, useCallback, useEffect, useRef, useState } from 'react'

import type { CowWidgetEventListeners } from '@cowprotocol/events'
import type { Command } from '@cowprotocol/types'
import {
  CowSwapWidgetHandler,
  CowSwapWidgetParams,
  CowSwapWidgetProps,
  EthereumProvider,
  SolanaProvider,
  createCowSwapWidget,
  WIDGET_CONTAINER_ID,
} from '@cowprotocol/widget-lib'

export interface CowSwapWidgetReactProps extends CowSwapWidgetProps {
  /** Stable ref that holds the widget handler while the widget exists, e.g. to call `closeAllModals()` */
  handlerRef?: { current: CowSwapWidgetHandler | null }
}

interface CreateWidgetParams {
  container: HTMLDivElement
  params: CowSwapWidgetParams
  provider?: EthereumProvider
  solanaProvider?: SolanaProvider
  listeners?: CowWidgetEventListeners
  onReady?: () => void
  onIframeReady: () => void
  onLoadingError?: () => void
  enableSafeSdkBridge: boolean
}
type MutableRef<T> = { current: T }
type SetWidgetHandler = (handler: CowSwapWidgetHandler | null) => void

type WidgetErrorState = { error: Error; message: string } | null

interface WidgetRefs {
  paramsRef: MutableRef<CowSwapWidgetParams | null>
  providerRef: MutableRef<EthereumProvider | undefined>
  solanaProviderRef: MutableRef<SolanaProvider | undefined>
  listenersRef: MutableRef<CowWidgetEventListeners | undefined>
  enableSafeSdkBridgeRef: MutableRef<boolean>
  widgetHandlerRef: MutableRef<CowSwapWidgetHandler | null>
}

interface WidgetSettings {
  params: CowSwapWidgetParams
  provider?: EthereumProvider
  solanaProvider?: SolanaProvider
  enableSafeSdkBridge: boolean
}

// eslint-disable-next-line max-lines-per-function
export function CowSwapWidget({
  params,
  provider,
  solanaProvider,
  listeners,
  onReady,
  onIframeReady,
  onLoadingError,
  enableSafeSdkBridge = true,
  handlerRef,
}: CowSwapWidgetReactProps): JSX.Element {
  const [error, setError] = useState<WidgetErrorState>(null)
  const paramsRef = useRef<CowSwapWidgetParams | null>(null)
  const providerRef = useRef<EthereumProvider | undefined>(provider)
  const solanaProviderRef = useRef<SolanaProvider | undefined>(solanaProvider)
  const listenersRef = useRef<CowWidgetEventListeners | undefined>(listeners)
  const enableSafeSdkBridgeRef = useRef(enableSafeSdkBridge)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const widgetHandlerRef = useRef<CowSwapWidgetHandler | null>(null)
  const handlerRefRef = useRef(handlerRef)
  const onLoadingErrorRef = useRef(onLoadingError)
  const onIframeReadyRef = useRef(onIframeReady)
  const latestSettingsRef = useRef<WidgetSettings>({ params, provider, solanaProvider, enableSafeSdkBridge })
  const failedSettingsRef = useRef<WidgetSettings | null>(null)

  useEffect(() => {
    onLoadingErrorRef.current = onLoadingError
  }, [onLoadingError])

  useEffect(() => {
    onIframeReadyRef.current = onIframeReady
  }, [onIframeReady])

  const handleIframeReady = useCallback(() => onIframeReadyRef.current?.(), [])

  useEffect(() => {
    latestSettingsRef.current = { params, provider, solanaProvider, enableSafeSdkBridge }
  })

  const setWidgetHandler = useCallback((handler: CowSwapWidgetHandler | null) => {
    widgetHandlerRef.current = handler

    if (handlerRefRef.current) handlerRefRef.current.current = handler
  }, [])

  useEffect(() => {
    handlerRefRef.current = handlerRef

    if (!handlerRef) return

    handlerRef.current = widgetHandlerRef.current

    return () => {
      handlerRef.current = null
    }
  }, [handlerRef])

  const tryOrHandleError = useCallback(
    (action: string, attemptedSettings: WidgetSettings, actionThatMightFail: Command) => {
      try {
        console.log(`[WIDGET] ${action}`)
        actionThatMightFail()
      } catch (_error) {
        const errorMessage = `Error ${action.toLowerCase()}`
        const error = _error instanceof Error ? _error : new Error('Unknown CowSwapWidget error', { cause: _error })

        console.error(`[WIDGET] ${errorMessage}`, error)
        destroyWidget(widgetHandlerRef.current, setWidgetHandler)
        paramsRef.current = null
        failedSettingsRef.current = attemptedSettings
        setError({ message: errorMessage, error })
        onLoadingErrorRef.current?.()
      }
    },
    [setWidgetHandler],
  )

  useDestroyWidgetOnUnmount({
    refs: { paramsRef, providerRef, solanaProviderRef, listenersRef, enableSafeSdkBridgeRef, widgetHandlerRef },
    setWidgetHandler,
  })

  useEffect(() => {
    const failedSettings = failedSettingsRef.current

    if (
      !failedSettings ||
      (failedSettings.provider === provider &&
        failedSettings.solanaProvider === solanaProvider &&
        failedSettings.enableSafeSdkBridge === enableSafeSdkBridge &&
        !areParamsDifferent(failedSettings.params, params))
    ) {
      return
    }

    failedSettingsRef.current = null
    setError(null)
    // `error` is here for its timing, not its value: this effect runs before the one that records a
    // failure, so on the very render that fails it still sees no failed settings. Without a rerun
    // keyed on the failure itself, a commit that changed both the params and a wallet is stuck —
    // the error screen unmounts the container, so the effect below bails too, and nothing retries
    // until the host happens to change another prop.
  }, [params, provider, solanaProvider, enableSafeSdkBridge, error])

  useEffect(() => {
    const enableSafeSdkBridgeDifferent = enableSafeSdkBridgeRef.current !== enableSafeSdkBridge
    const paramsDifferent = !paramsRef.current || areParamsDifferent(paramsRef.current, params)

    if (!containerRef.current || (!paramsDifferent && !enableSafeSdkBridgeDifferent)) {
      return
    }

    const container = containerRef.current
    const handler = widgetHandlerRef.current
    paramsRef.current = params
    enableSafeSdkBridgeRef.current = enableSafeSdkBridge

    // Read from the refs rather than the props: the effects that advance them run after this one,
    // so on a render that changed a wallet the ref still holds the one this attempt hands over —
    // and that is the wallet the recovery effect above has to see replaced before it clears.
    const attemptedSettings = (): WidgetSettings => ({
      params,
      provider: providerRef.current,
      solanaProvider: solanaProviderRef.current,
      enableSafeSdkBridge,
    })

    if (handler === null) {
      providerRef.current = provider
      tryOrHandleError('Creating a new widget', attemptedSettings(), () => {
        setWidgetHandler(
          createWidget({
            container,
            params,
            provider,
            solanaProvider: solanaProviderRef.current,
            listeners,
            onReady,
            onIframeReady: handleIframeReady,
            onLoadingError,
            enableSafeSdkBridge,
          }),
        )
        listenersRef.current = listeners
      })
    } else if (enableSafeSdkBridgeDifferent) {
      providerRef.current = provider
      tryOrHandleError('Recreating the widget', attemptedSettings(), () => {
        setWidgetHandler(null)
        handler.destroy()
        setWidgetHandler(
          createWidget({
            container,
            params,
            provider,
            solanaProvider: solanaProviderRef.current,
            listeners,
            onReady,
            onIframeReady: handleIframeReady,
            onLoadingError,
            enableSafeSdkBridge,
          }),
        )
        listenersRef.current = listeners
      })
    } else {
      tryOrHandleError('Updating the widget', attemptedSettings(), () => handler.updateParams(params))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, enableSafeSdkBridge, tryOrHandleError, error])

  useEffect(() => {
    if (providerRef.current === provider) return

    providerRef.current = provider

    const handler = widgetHandlerRef.current
    const container = containerRef.current
    if (handler && container) {
      const attemptedSettings: WidgetSettings = {
        params,
        provider,
        solanaProvider: solanaProviderRef.current,
        enableSafeSdkBridge,
      }

      tryOrHandleError('Updating the provider', attemptedSettings, () => {
        setWidgetHandler(null)
        handler.destroy()

        setWidgetHandler(
          createWidget({
            container,
            params,
            provider,
            solanaProvider: solanaProviderRef.current,
            listeners,
            onReady,
            onIframeReady: handleIframeReady,
            onLoadingError,
            enableSafeSdkBridge,
          }),
        )
        enableSafeSdkBridgeRef.current = enableSafeSdkBridge
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onReady, provider, tryOrHandleError])

  useEffect(() => {
    if (solanaProviderRef.current === solanaProvider) return

    // Recorded before the handler check, never after: this ref is what the host has lent, not what
    // the widget was last told. A failed update leaves no handler and an error screen, and the
    // widget rebuilt from the next working params reads the wallet from here — so skipping the
    // write would hand it one the host has already replaced, with nothing left to correct it.
    solanaProviderRef.current = solanaProvider

    const handler = widgetHandlerRef.current

    if (!handler) return

    tryOrHandleError('Updating the Solana provider', latestSettingsRef.current, () =>
      handler.updateSolanaProvider(solanaProvider),
    )
  }, [solanaProvider, tryOrHandleError])

  useEffect(() => {
    if (!widgetHandlerRef.current || listenersRef.current === listeners) return

    const handler = widgetHandlerRef.current
    tryOrHandleError('Updating the listeners', latestSettingsRef.current, () => handler.updateListeners(listeners))
  }, [listeners, tryOrHandleError])

  if (error) {
    return <WidgetError error={error} />
  }

  return (
    <div
      ref={containerRef}
      id={WIDGET_CONTAINER_ID}
      style={{
        width: '100%',
        flex: '1 0 auto',
      }}
    />
  )
}

function areParamsDifferent(prev: CowSwapWidgetParams, next: CowSwapWidgetParams): boolean {
  return areParamsHooksDifferent(prev, next) || JSON.stringify(prev) !== JSON.stringify(next)
}

function areParamsHooksDifferent(prev: CowSwapWidgetParams, next: CowSwapWidgetParams): boolean {
  const nextHooks = next.hooks ?? {}
  const nextKeys = Object.keys(nextHooks)

  const prevHooks = prev.hooks ?? {}
  const prevKeys = Object.keys(prevHooks)

  return (
    nextKeys.some((_key) => {
      const key = _key as keyof CowSwapWidgetParams['hooks']
      return nextHooks[key] !== prevHooks[key]
    }) ||
    prevKeys.some((_key) => {
      const key = _key as keyof CowSwapWidgetParams['hooks']
      return nextHooks[key] !== prevHooks[key]
    })
  )
}

function createWidget({
  container,
  params,
  provider,
  solanaProvider,
  listeners,
  onReady,
  onIframeReady,
  onLoadingError,
  enableSafeSdkBridge,
}: CreateWidgetParams): CowSwapWidgetHandler {
  return createCowSwapWidget(container, {
    params,
    provider,
    solanaProvider,
    listeners,
    onReady,
    onIframeReady,
    enableSafeSdkBridge,
    onLoadingError,
  })
}

function destroyWidget(handler: CowSwapWidgetHandler | null, setWidgetHandler: SetWidgetHandler): void {
  if (!handler) return

  setWidgetHandler(null)

  try {
    handler.destroy()
  } catch (err: unknown) {
    console.error('[WIDGET] Error destroying the widget', err)
  }
}

function useDestroyWidgetOnUnmount({
  refs,
  setWidgetHandler,
}: {
  refs: WidgetRefs
  setWidgetHandler: SetWidgetHandler
}): void {
  useEffect(() => {
    return () => {
      refs.paramsRef.current = null
      refs.providerRef.current = undefined
      refs.solanaProviderRef.current = undefined
      refs.listenersRef.current = undefined
      refs.enableSafeSdkBridgeRef.current = true

      destroyWidget(refs.widgetHandlerRef.current, setWidgetHandler)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

function WidgetError({ error }: { error: NonNullable<WidgetErrorState> }): JSX.Element {
  return (
    <div style={{ color: '#ff3a3a' }}>
      {error.message}
      {error.error.message && <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.75em' }}>{error.error.message}</pre>}
    </div>
  )
}
