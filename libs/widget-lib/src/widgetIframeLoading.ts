const LOADING_TIMEOUT = 60_000
const WIDGET_LOADING_ERROR_CLASS = 'cow-widget-loading-error'
const WIDGET_LOADING_ERROR_LEAVE_CLASS = `${WIDGET_LOADING_ERROR_CLASS}-leave`
const STYLE_MARKER_ATTRIBUTE = `data-${WIDGET_LOADING_ERROR_CLASS}`
const ERROR_LEAVE_MS = 320

interface WidgetIframeLoadingContext {
  cancelWidgetLoading(): void
  onWidgetReady(): void
  restartWidgetLoading(): void
}

export function widgetIframeLoading(
  container: HTMLElement,
  iframe: HTMLIFrameElement,
  getSrc: () => string,
  setup: () => void,
  destroy: (skipIframeDestroy?: boolean) => void,
  onWidgetLoadingError?: () => void,
): WidgetIframeLoadingContext {
  let cancelled = false
  let timeout: number | null = null
  let iframeDisplayBeforeHide: string | null = null

  function clearLoadingTimeout(): void {
    if (timeout === null) return

    clearTimeout(timeout)
    timeout = null
  }

  function dismissLoadingError(): void {
    if (iframeDisplayBeforeHide !== null) {
      iframe.style.display = iframeDisplayBeforeHide
      iframeDisplayBeforeHide = null
    }

    container.querySelectorAll(`.${WIDGET_LOADING_ERROR_CLASS}`).forEach((node) => {
      removeLoadingError(node)
    })
  }

  function cancelWidgetLoading(): void {
    cancelled = true
    clearLoadingTimeout()
  }

  function onWidgetReady(): void {
    clearLoadingTimeout()
    dismissLoadingError()
  }

  function onLoadingError(): void {
    clearLoadingTimeout()
    onWidgetLoadingError?.()

    if (iframeDisplayBeforeHide === null) {
      iframeDisplayBeforeHide = iframe.style.display
    }

    iframe.style.display = 'none'
    ensureLoadingErrorStyles()

    const loadingContainer = buildLoadingErrorPanel(() => {
      removeLoadingError(loadingContainer, true)
      destroy(true)
      iframe.src = 'about:blank'
      iframe.style.display = ''
      iframeDisplayBeforeHide = null

      setTimeout(() => {
        iframe.src = getSrc()
        setup()
      }, 100)
    })

    container.appendChild(loadingContainer)
  }

  iframe.addEventListener('error', (iframeLoadingError) => {
    if (cancelled) return

    console.error('Could not load iframe', iframeLoadingError)

    onLoadingError()
  })

  function armLoadingTimeout(): void {
    clearLoadingTimeout()

    timeout = window.setTimeout(() => {
      if (cancelled) return

      onLoadingError()
    }, LOADING_TIMEOUT)
  }

  /**
   * Puts the deadline back for a document that replaced the first one.
   *
   * The timer is cleared the moment the widget first says READY, so without this a replacement
   * load — swapping the host's wallet reloads the iframe — runs unwatched: a document that never
   * comes up and never fires an `error` event leaves the host with no `onLoadingError` and the user
   * with no Reload button.
   */
  function restartWidgetLoading(): void {
    cancelled = false
    armLoadingTimeout()
  }

  armLoadingTimeout()

  return {
    cancelWidgetLoading,
    onWidgetReady,
    restartWidgetLoading,
  }
}

function buildLoadingErrorPanel(onReload: () => void): HTMLDivElement {
  const loadingContainer = document.createElement('div')
  const reloadBtn = document.createElement('button')
  const errorText = document.createElement('p')

  reloadBtn.innerText = 'Reload'
  reloadBtn.addEventListener('click', onReload)
  errorText.innerText = "Couldn't load the page. Please, try again later"

  loadingContainer.classList.add(WIDGET_LOADING_ERROR_CLASS)
  loadingContainer.appendChild(errorText)
  loadingContainer.appendChild(reloadBtn)

  return loadingContainer
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function removeLoadingError(node: Element, immediate = false): void {
  if (!(node instanceof HTMLElement) || !node.isConnected) return

  if (immediate || prefersReducedMotion()) {
    node.remove()
    return
  }

  if (node.classList.contains(WIDGET_LOADING_ERROR_LEAVE_CLASS)) return

  const remove = (): void => {
    node.remove()
  }

  node.classList.add(WIDGET_LOADING_ERROR_LEAVE_CLASS)
  node.addEventListener('transitionend', remove, { once: true })
  window.setTimeout(remove, ERROR_LEAVE_MS)
}

let sharedLoadingErrorStyleSheet: CSSStyleSheet | null = null

/**
 * Injects the default error styles once. Prefers a constructable stylesheet (not subject to
 * `style-src 'unsafe-inline'`); falls back to a `<style>` element on browsers that lack support.
 */
function ensureLoadingErrorStyles(): void {
  if (typeof document === 'undefined') return

  if (supportsConstructableStyleSheets()) {
    if (!sharedLoadingErrorStyleSheet) {
      sharedLoadingErrorStyleSheet = new CSSStyleSheet()
      sharedLoadingErrorStyleSheet.replaceSync(LOADING_ERROR_STYLES)
    }

    if (!document.adoptedStyleSheets.includes(sharedLoadingErrorStyleSheet)) {
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sharedLoadingErrorStyleSheet]
    }

    return
  }

  if (!document.head.querySelector(`style[${STYLE_MARKER_ATTRIBUTE}]`)) {
    const style = document.createElement('style')
    style.setAttribute(STYLE_MARKER_ATTRIBUTE, '')
    style.textContent = LOADING_ERROR_STYLES
    document.head.appendChild(style)
  }
}

function supportsConstructableStyleSheets(): boolean {
  return (
    typeof document !== 'undefined' &&
    'adoptedStyleSheets' in Document.prototype &&
    typeof CSSStyleSheet === 'function' &&
    typeof CSSStyleSheet.prototype.replaceSync === 'function'
  )
}

const LOADING_ERROR_STYLES = `
.${WIDGET_LOADING_ERROR_CLASS} {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
  justify-content: center;
  text-align: center;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 200px;
  padding: 24px;
  background: #fff5f5;
  color: #d32f2f;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  font-weight: 500;
}

.${WIDGET_LOADING_ERROR_LEAVE_CLASS} {
  opacity: 0;
  pointer-events: none;
}

.${WIDGET_LOADING_ERROR_CLASS} p {
  margin: 0;
}

.${WIDGET_LOADING_ERROR_CLASS} button {
  padding: 8px 24px;
  border-radius: 8px;
  font: inherit;
  cursor: pointer;
  border: 1px solid #d32f2f;
  background: transparent;
  color: #d32f2f;
}

.${WIDGET_LOADING_ERROR_CLASS} button:disabled {
  cursor: progress;
  opacity: 0.75;
}

.${WIDGET_LOADING_ERROR_CLASS} button:not(:disabled):hover {
  background: #d32f2f;
  color: #fff5f5;
}`
