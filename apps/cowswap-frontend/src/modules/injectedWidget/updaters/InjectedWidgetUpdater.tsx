import { useAtom, useSetAtom } from 'jotai'
import { ReactNode, useEffect, useRef } from 'react'

import { deepEqual } from '@cowprotocol/common-utils'
import { getParentOrigin } from '@cowprotocol/iframe-transport'
import {
  UpdateAppDataPayload,
  UpdateParamsPayload,
  widgetIframeTransport,
  WidgetMethodsEmit,
  WidgetMethodsListen,
} from '@cowprotocol/widget-lib'

import { injectedWidgetParamsAtom, setWidgetLocale } from 'entities/injectedWidget'

import { useNavigate } from 'common/hooks/useNavigate'
import { TRADE_URL_FORCE_NAVIGATE_KEY } from 'common/modules/tradeNavigation'

import { IframeResizer } from './IframeResizer'

import { drainEarlyWidgetMessages } from '../../../earlyWidgetMessages'
import { useListenCloseAllModals } from '../hooks/useListenCloseAllModals'
import { useReportDiscardedPartnerFee } from '../hooks/useReportDiscardedPartnerFee'
import { WidgetParamsErrorsScreen } from '../pure/WidgetParamsErrorsScreen'
import { injectedWidgetHooksEnabledAtom } from '../state/injectedWidgetHooksEnabledAtom'
import { injectedWidgetMetaDataAtom } from '../state/injectedWidgetMetaDataAtom'
import { getCurrentLocationWithTheme, isThemeOnlyWidgetUpdate } from '../utils/themeOnlyWidgetUpdate.utils'
import { validateWidgetParams } from '../utils/validateWidgetParams'
import {
  cacheWidgetMessage,
  clearCachedWidgetMessage,
  getCachedWidgetMessageMethods,
  registerCachedMessageHandler,
  replayCachedWidgetMessage,
} from '../utils/widgetMessagesCache.utils'
;(function initInjectedWidget() {
  const isInIframe = window.parent !== window.self

  const parent = window.parent
  const parentOrigin = getParentOrigin()

  if (!parent || !isInIframe || !parentOrigin) {
    drainEarlyWidgetMessages()
    return
  }

  window.addEventListener('message', cacheWidgetMessage)

  // Messages posted on iframe `load` land before this chunk evaluates. The entry module buffered them.
  drainEarlyWidgetMessages().forEach((event) => {
    cacheWidgetMessage(event)
  })

  /**
   * To avoid delays, immediately send an activation message and start listening messages
   */
  widgetIframeTransport.postMessageToWindow(parent, WidgetMethodsEmit.ACTIVATE, void 0, parentOrigin)

  /**
   * Intercept window.open to send a message to the parent window to handle the opening of deeplinks in the parent window.
   *
   * IMPORTANT: Do not call the native window.open for deeplinks here: createCowSwapWidget registers
   * interceptDeepLinks which opens in the parent, so calling both would open two tabs / popups.
   *
   * Exception: when the call passes window features (e.g. `width=...,height=...`), it's a real popup
   * that needs bidirectional postMessage with the opener (e.g. Coinbase Wallet SDK's keys.coinbase.com
   * popup). Those must open from the iframe itself so the SDK gets a real cross-origin Window back.
   */
  const nativeWindowOpen = window.open.bind(window)
  window.open = function (...args) {
    const [href = '', target = '', features = ''] = args

    const isPopupWithFeatures = typeof features === 'string' && /\b(width|height)\s*=/.test(features)
    if (isPopupWithFeatures) {
      return nativeWindowOpen(href, target, features)
    }

    widgetIframeTransport.postMessageToWindow(
      parent,
      WidgetMethodsEmit.INTERCEPT_WINDOW_OPEN,
      { href, target, rel: features },
      parentOrigin,
    )

    return window
  }
})()

export function InjectedWidgetUpdater(): ReactNode {
  const [
    {
      errors: validationErrors,
      params: { partnerFee, appCode },
    },
    updateParams,
  ] = useAtom(injectedWidgetParamsAtom)
  const setHooksEnabled = useSetAtom(injectedWidgetHooksEnabledAtom)
  const updateMetaData = useSetAtom(injectedWidgetMetaDataAtom)
  useListenCloseAllModals()
  useReportDiscardedPartnerFee(appCode, partnerFee)

  const navigate = useNavigate()
  const prevData = useRef<UpdateParamsPayload | null>(null)
  const isReadySentRef = useRef(false)

  useEffect(() => {
    // Stop listening of message outside of React
    window.removeEventListener('message', cacheWidgetMessage)

    const parentOrigin = getParentOrigin()

    if (!parentOrigin) {
      return
    }

    const updateParamsHandler = (data: UpdateParamsPayload): void => {
      if (
        // If the data is the same as the previous data
        prevData.current &&
        deepEqual(prevData.current, data) &&
        // And the pathname is the same as the current widget pathname, do nothing
        // This is needed since the app updates the pathname independently of the widget params
        window.location.pathname === data.urlParams.pathname
      ) {
        return
      }

      if (isThemeOnlyWidgetUpdate(prevData.current, data)) {
        prevData.current = data
        navigate(getCurrentLocationWithTheme(data.urlParams.search), { replace: true })
        return
      }

      // Update params
      prevData.current = data

      const appParams = data.appParams
      const urlQuery = new URLSearchParams(data.urlParams.search)
      setWidgetLocale(urlQuery.get('lng'))

      const errors = validateWidgetParams(appParams)
      setHooksEnabled(urlQuery.get('hooksEnabled') === 'true')

      updateParams({ params: appParams, errors })

      navigate(withForceTradeNavigate(data.urlParams), { replace: true })
    }

    // Start listening for messages inside of React
    const updateParamsListener = widgetIframeTransport.listenToMessageFromWindow(
      window,
      window.parent,
      WidgetMethodsListen.UPDATE_PARAMS,
      updateParamsHandler,
      parentOrigin,
    )
    registerCachedMessageHandler(WidgetMethodsListen.UPDATE_PARAMS, updateParamsHandler)

    const updateAppDataHandler = (data: UpdateAppDataPayload): void => {
      if (data.metaData) {
        updateMetaData(data.metaData)
      }
    }

    const updateAppDataListener = widgetIframeTransport.listenToMessageFromWindow(
      window,
      window.parent,
      WidgetMethodsListen.UPDATE_APP_DATA,
      updateAppDataHandler,
      parentOrigin,
    )
    registerCachedMessageHandler(WidgetMethodsListen.UPDATE_APP_DATA, updateAppDataHandler)

    // Process all cached messages
    getCachedWidgetMessageMethods().forEach((method) => {
      replayCachedWidgetMessage(method)
      clearCachedWidgetMessage(method)
    })

    // Do not wrap this in `requestAnimationFrame`, as it does not run while this iframe is `display: none`, which is how the host shows the load error:
    const parent = window.parent !== window.self ? window.parent : null

    if (parent && !isReadySentRef.current) {
      isReadySentRef.current = true
      widgetIframeTransport.postMessageToWindow(parent, WidgetMethodsEmit.READY, void 0, parentOrigin)
    }

    return () => {
      widgetIframeTransport.stopListeningWindowListener(window, updateParamsListener)
      widgetIframeTransport.stopListeningWindowListener(window, updateAppDataListener)
    }
  }, [setHooksEnabled, updateMetaData, navigate, updateParams])

  return (
    <>
      <WidgetParamsErrorsScreen errors={validationErrors} />
      <IframeResizer />
    </>
  )
}

function withForceTradeNavigate({
  pathname,
  search,
}: UpdateParamsPayload['urlParams']): UpdateParamsPayload['urlParams'] {
  const searchParams = new URLSearchParams(search)
  searchParams.set(TRADE_URL_FORCE_NAVIGATE_KEY, 'true')

  return { pathname, search: searchParams.toString() }
}
