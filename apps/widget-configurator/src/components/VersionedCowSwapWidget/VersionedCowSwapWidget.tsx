import { ReactNode, Suspense, useCallback, useEffect, useRef } from 'react'

import type { CowWidgetEventListeners } from '@cowprotocol/events'
import type { CowSwapWidgetParams, CowSwapWidgetProps } from '@cowprotocol/widget-lib'
import { CowSwapWidget } from '@cowprotocol/widget-react'

import { LAZY_WIDGETS_BY_VERSION } from '../../utils/widget-sdk-versions/widget-sdk-versions.loaders'
import {
  widgetSdkVersionSupportsReadyEvent,
  widgetSdkVersionSupportsSolanaProvider,
} from '../../utils/widget-sdk-versions/widget-sdk-versions.utils'

import type { WidgetSdkVersion } from '../../utils/widget-sdk-versions/widget-sdk-versions.constants'

export interface VersionedCowSwapWidgetProps {
  sdkVersion: WidgetSdkVersion
  params: CowSwapWidgetParams
  provider?: CowSwapWidgetProps['provider']
  solanaProvider?: CowSwapWidgetProps['solanaProvider']
  listeners?: CowWidgetEventListeners
  onReady?: () => void
  onIframeReady?: () => void
  onLoadingError?: () => void
}

type PinnedWidgetSdkVersion = Exclude<WidgetSdkVersion, 'local'>

export function VersionedCowSwapWidget({
  sdkVersion,
  params,
  provider,
  solanaProvider,
  listeners,
  onReady,
  onIframeReady,
  onLoadingError,
}: VersionedCowSwapWidgetProps): ReactNode {
  const widgetProps = { params, provider, solanaProvider, listeners, onReady, onIframeReady, onLoadingError }

  if (sdkVersion === 'local') {
    return <CowSwapWidget {...widgetProps} />
  }

  return <LazyPinnedCowSwapWidget sdkVersion={sdkVersion} {...widgetProps} />
}

function attachIframeLoadReveal(host: HTMLElement, onIframeLoad: () => void): void {
  const iframe = host.querySelector('iframe')
  if (!iframe) return

  iframe.addEventListener('load', onIframeLoad, { once: true })
}

function LazyPinnedCowSwapWidget({
  sdkVersion,
  params,
  provider,
  solanaProvider,
  listeners,
  onReady,
  onIframeReady,
}: VersionedCowSwapWidgetProps & { sdkVersion: PinnedWidgetSdkVersion }): ReactNode {
  const LazyCowSwapWidget = LAZY_WIDGETS_BY_VERSION[sdkVersion]
  // Pinned SDKs predate `onIframeReady`, so their `onReady` has to stand in for it.
  const handleReady = useCallback((): void => {
    onIframeReady?.()
    onReady?.()
  }, [onIframeReady, onReady])
  const legacyIframeLoadReveal = widgetSdkVersionSupportsReadyEvent(sdkVersion) ? undefined : handleReady

  return (
    <Suspense fallback={null}>
      <LegacyPinnedPreviewReveal onIframeLoad={legacyIframeLoadReveal}>
        <LazyCowSwapWidget
          params={params}
          provider={provider}
          solanaProvider={widgetSdkVersionSupportsSolanaProvider(sdkVersion) ? solanaProvider : undefined}
          listeners={listeners}
          onReady={handleReady}
        />
      </LegacyPinnedPreviewReveal>
    </Suspense>
  )
}

/**
 * Mounts inside Suspense after the pinned chunk loads, so CowSwapWidget's effect has already
 * appended the iframe — no MutationObserver needed.
 */
function LegacyPinnedPreviewReveal({
  onIframeLoad,
  children,
}: {
  onIframeLoad?: () => void
  children: ReactNode
}): ReactNode {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!onIframeLoad) return

    const host = hostRef.current
    if (!host) return

    attachIframeLoadReveal(host, onIframeLoad)
  }, [onIframeLoad])

  return (
    <div ref={hostRef} style={{ width: '100%' }}>
      {children}
    </div>
  )
}
