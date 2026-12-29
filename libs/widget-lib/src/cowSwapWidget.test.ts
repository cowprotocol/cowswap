/**
 * @jest-environment jsdom
 */

import {
  IframeSolanaProviderEvents,
  iframeSolanaProviderTransport,
  SolanaProviderMethod,
  type SolanaProvider,
} from '@cowprotocol/iframe-transport'

import { CowSwapWidgetHandler, createCowSwapWidget } from './cowSwapWidget'
import { WIDGET_IFRAME_SANDBOX, WIDGET_IFRAME_SANDBOX_WITHOUT_POPUPS } from './cowSwapWidget.constants'
import { CowSwapWidgetParams, TradeType, WidgetMethodsEmit, WidgetMethodsListen } from './types'
import { buildWidgetUrl } from './urlUtils'
import { widgetIframeTransport } from './widgetIframeTransport'

const widgetHandlers: CowSwapWidgetHandler[] = []

describe('createCowSwapWidget', () => {
  const originalOpen = window.open

  beforeEach(() => {
    document.body.innerHTML = ''
    window.open = jest.fn()
  })

  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    window.open = originalOpen
    jest.restoreAllMocks()
  })

  it('updates container width and default height when params change', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    const handler = createCowSwapWidget(container, {
      params: {
        appCode: 'widget-test',
        rootStyle: {
          width: '100%',
          height: '640px',
          backgroundColor: 'red',
          borderRadius: '1.6rem',
        },
      },
    })
    widgetHandlers.push(handler)

    expect(container.style.width).toBe('100%')
    expect(container.style.height).toBe('640px')
    expect(container.style.backgroundColor).toBe('red')
    expect(container.style.borderRadius).toBe('1.6rem')

    handler.updateParams({
      appCode: 'widget-test',
      rootStyle: {
        width: '320px',
        height: '432px',
        backgroundColor: 'transparent',
        borderRadius: '0',
      },
    })

    expect(container.style.width).toBe('320px')
    expect(container.style.height).toBe('432px')
    expect(container.style.backgroundColor).toBe('transparent')
    expect(container.style.borderRadius).toBe('0')
  })

  it('applies rootStyle to the container and makes the iframe fill it', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    widgetHandlers.push(
      createCowSwapWidget(container, {
        params: {
          appCode: 'widget-test',
          rootStyle: { backgroundColor: 'blue', margin: '12px', border: '2px solid green' },
        },
      }),
    )

    expect(container.style.backgroundColor).toBe('blue')
    expect(container.style.margin).toBe('12px')
    expect(container.style.border).toBe('2px solid green')

    const iframe = getIframe(container)
    expect(iframe.style.width).toBe('100%')
    expect(iframe.style.height).toBe('100%')
  })

  it('updates the dynamic height css variable on resize events', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    const handler = createCowSwapWidget(container, {
      params: {
        appCode: 'widget-test',
        rootStyle: { height: '640px' },
      },
    })
    widgetHandlers.push(handler)

    const iframe = getIframe(container)

    emitWidgetEvent(iframe, WidgetMethodsEmit.UPDATE_HEIGHT, { height: 400 })
    expect(container.style.getPropertyValue('--dynamicHeight')).toBe('400px')

    handler.updateParams({
      appCode: 'widget-test',
      rootStyle: { height: '432px', maxHeight: '350px' },
    })

    emitWidgetEvent(iframe, WidgetMethodsEmit.UPDATE_HEIGHT, { height: 500 })
    expect(container.style.getPropertyValue('--dynamicHeight')).toBe('500px')
    expect(container.style.height).toBe('432px')
    expect(container.style.maxHeight).toBe('350px')

    emitWidgetEvent(iframe, WidgetMethodsEmit.SET_FULL_HEIGHT, {})
    expect(container.style.getPropertyValue('--dynamicHeight')).toBe('100dvh')
  })

  it('applies deprecated width and height on create and updateParams', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => void 0)
    const container = document.createElement('div')
    document.body.appendChild(container)

    const handler = createCowSwapWidget(container, {
      params: {
        appCode: 'widget-test',
        width: '100%',
        height: '640px',
      },
    })
    widgetHandlers.push(handler)

    expect(container.style.width).toBe('100%')
    expect(container.style.height).toBe('640px')

    handler.updateParams({
      appCode: 'widget-test',
      width: '320px',
      height: '432px',
    })

    expect(container.style.width).toBe('320px')
    expect(container.style.height).toBe('432px')
    warnSpy.mockRestore()
  })

  it('applies deprecated maxHeight on the container without clamping dynamic height', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    const handler = createCowSwapWidget(container, {
      params: {
        appCode: 'widget-test',
        rootStyle: { height: 'var(--dynamicHeight)' },
        maxHeight: 400,
      },
    })
    widgetHandlers.push(handler)

    const iframe = getIframe(container)

    emitWidgetEvent(iframe, WidgetMethodsEmit.UPDATE_HEIGHT, { height: 500 })

    expect(container.style.getPropertyValue('--dynamicHeight')).toBe('500px')
    expect(container.style.maxHeight).toBe('400px')
  })

  it('warns when deprecated width conflicts with rootStyle.width', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => void 0)
    const container = document.createElement('div')
    document.body.appendChild(container)

    widgetHandlers.push(
      createCowSwapWidget(container, {
        params: {
          appCode: 'widget-test',
          width: '100%',
          rootStyle: { width: '320px' },
        },
      }),
    )

    expect(warnSpy).toHaveBeenCalledWith(
      'Both params.width and rootStyle.width have been set. params.width will be ignored.',
    )
    expect(container.style.width).toBe('320px')

    warnSpy.mockRestore()
  })

  it('warns when deprecated theme.boxShadow is used', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => void 0)
    const container = document.createElement('div')
    document.body.appendChild(container)

    widgetHandlers.push(
      createCowSwapWidget(container, {
        params: {
          appCode: 'widget-test',
          theme: {
            baseTheme: 'light',
            primary: '#052b65',
            background: '#FFFFFF',
            paper: '#FFFFFF',
            text: '#052B65',
            danger: '#D41300',
            warning: '#F8D06B',
            alert: '#DB971E',
            info: '#0d5ed9',
            success: '#007B28',
            boxShadow: 'none',
          },
        },
      }),
    )

    expect(warnSpy).toHaveBeenCalledWith('params.theme.boxShadow is deprecated. Use cardStyle.boxShadow instead.')

    warnSpy.mockRestore()
  })

  it('warns when deprecated theme.boxShadow conflicts with cardStyle.boxShadow', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => void 0)
    const container = document.createElement('div')
    document.body.appendChild(container)

    widgetHandlers.push(
      createCowSwapWidget(container, {
        params: {
          appCode: 'widget-test',
          theme: {
            baseTheme: 'light',
            primary: '#052b65',
            background: '#FFFFFF',
            paper: '#FFFFFF',
            text: '#052B65',
            danger: '#D41300',
            warning: '#F8D06B',
            alert: '#DB971E',
            info: '#0d5ed9',
            success: '#007B28',
            boxShadow: 'none',
          },
          cardStyle: { boxShadow: '0 0 32px 0 black' },
        },
      }),
    )

    expect(warnSpy).toHaveBeenCalledWith(
      'Both params.theme.boxShadow and cardStyle.boxShadow have been set. params.theme.boxShadow will be ignored.',
    )
    expect(warnSpy).not.toHaveBeenCalledWith('params.theme.boxShadow is deprecated. Use cardStyle.boxShadow instead.')

    warnSpy.mockRestore()
  })

  it('opens https links requested by the widget', () => {
    const { iframe } = createWidget()

    dispatchInterceptWindowOpen('https://example.com', undefined, iframe)

    expect(window.open).toHaveBeenCalledWith('https://example.com/', '_blank', 'noopener')
  })

  it('blocks javascript urls requested by the widget', () => {
    const { iframe } = createWidget()

    dispatchInterceptWindowOpen('javascript://%0Aalert(1)', undefined, iframe)

    expect(window.open).not.toHaveBeenCalled()
  })

  it('opens relative links requested by the widget', () => {
    const { iframe } = createWidget()

    dispatchInterceptWindowOpen('/faq', undefined, iframe)

    expect(window.open).toHaveBeenCalledWith('https://swap.cow.fi/faq', '_blank', 'noopener')
  })

  it('accepts messages from a custom widget baseUrl origin', () => {
    const { iframe } = createWidget('https://barn.cow.fi')

    dispatchInterceptWindowOpen('https://example.com', 'https://barn.cow.fi', iframe)

    expect(window.open).toHaveBeenCalledWith('https://example.com/', '_blank', 'noopener')
  })

  it('ignores messages from an untrusted origin', () => {
    const { iframe } = createWidget('https://swap.cow.fi')

    dispatchInterceptWindowOpen('https://example.com', 'https://attacker.example', iframe)

    expect(window.open).not.toHaveBeenCalled()
  })

  it('does not window.open when disableWindowOpen = true', () => {
    const { iframe } = createWidget(undefined, { disableWindowOpen: true, standaloneMode: false })

    dispatchInterceptWindowOpen('https://example.com', undefined, iframe)

    expect(window.open).not.toHaveBeenCalled()
  })

  it('keeps popup permissions in the default iframe sandbox', () => {
    const { iframe } = createWidget()

    expect(iframe.getAttribute('sandbox')).toBe(WIDGET_IFRAME_SANDBOX)
  })

  it('removes popup permissions from the iframe sandbox when disableWindowOpen = true', () => {
    const { iframe } = createWidget(undefined, { disableWindowOpen: true, standaloneMode: false })

    expect(iframe.getAttribute('sandbox')).toBe(WIDGET_IFRAME_SANDBOX_WITHOUT_POPUPS)
    expect(iframe.getAttribute('sandbox')).not.toContain('allow-popups')
    expect(iframe.getAttribute('sandbox')).not.toContain('allow-popups-to-escape-sandbox')
  })

  it('reloads the iframe with no popup permissions when disableWindowOpen changes on updateParams', () => {
    const handler = createWidget()
    const iframe = handler.iframe
    const nextParams = {
      appCode: 'test-app',
      chainId: 100,
      tradeType: TradeType.SWAP,
      disableWindowOpen: true,
      standaloneMode: false,
    }

    expect(iframe.getAttribute('sandbox')).toBe(WIDGET_IFRAME_SANDBOX)

    handler.updateParams(nextParams)
    dispatchInterceptWindowOpen('https://example.com', undefined, iframe)

    expect(iframe.getAttribute('sandbox')).toBe(WIDGET_IFRAME_SANDBOX_WITHOUT_POPUPS)
    expect(iframe.src).toBe('about:blank')

    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)
    iframe.dispatchEvent(new Event('load'))
    postMessageSpy.mockRestore()

    expect(iframe.src).toBe(buildWidgetUrl(nextParams))
    expect(window.open).not.toHaveBeenCalled()
  })

  it('keeps parent widget messages while Safe SDK forwarding is disabled', () => {
    const postMessageSpy = jest.spyOn(window.parent, 'postMessage').mockImplementation(() => void 0)
    const { iframe } = createWidget(undefined, undefined, false)

    dispatchInterceptWindowOpen('/faq', undefined, iframe)
    dispatchSafeSdkRequest(iframe)

    expect(window.open).toHaveBeenCalledWith('https://swap.cow.fi/faq', '_blank', 'noopener')
    expect(postMessageSpy).not.toHaveBeenCalled()

    postMessageSpy.mockRestore()
  })

  it('throws when appCode is omitted', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    expect(() =>
      createCowSwapWidget(container, {
        params: {
          chainId: 1,
          tradeType: TradeType.SWAP,
        } as CowSwapWidgetParams,
      }),
    ).toThrow('Required param `appCode` is missing')

    expect(container.querySelector('iframe')).toBeNull()
  })

  it('throws when appCode is blank on updateParams', () => {
    const { updateParams } = createWidget()

    expect(() => updateParams({ appCode: '   ' } as CowSwapWidgetParams)).toThrow('Required param `appCode` is missing')
  })
})

describe('createCowSwapWidget baseUrl origin', () => {
  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  it('rejects reloading the iframe on another origin, keeping the loaded widget', () => {
    const handler = createWidget('https://swap.cow.fi')
    const iframe = handler.iframe
    const srcBefore = iframe.src

    expect(() =>
      handler.updateParams({
        appCode: 'test-app',
        baseUrl: 'https://other.example',
        disableWindowOpen: true,
        standaloneMode: false,
      }),
    ).toThrow('Changing `baseUrl` to another origin requires creating a new widget')

    expect(iframe.src).toBe(srcBefore)
    expect(iframe.getAttribute('sandbox')).toBe(WIDGET_IFRAME_SANDBOX)
  })

  it('rejects another origin without a reload too, so retrying after a loading error stays on the trusted origin', () => {
    jest.useFakeTimers()
    jest.spyOn(console, 'error').mockImplementation(() => void 0)
    const handler = createWidget('https://swap.cow.fi')
    const iframe = handler.iframe

    expect(() =>
      handler.updateParams({
        appCode: 'test-app',
        baseUrl: 'https://other.example',
        chainId: 1,
        tradeType: TradeType.SWAP,
      }),
    ).toThrow('Changing `baseUrl` to another origin requires creating a new widget')

    iframe.dispatchEvent(new Event('error'))
    iframe.parentElement?.querySelector<HTMLButtonElement>('.cow-widget-loading-error button')?.click()
    jest.advanceTimersByTime(100)

    expect(new URL(iframe.src).origin).toBe('https://swap.cow.fi')
  })
})

describe('createCowSwapWidget closeAllModals', () => {
  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    jest.restoreAllMocks()
  })

  it('asks the widget to close its modals', () => {
    const { iframe, closeAllModals } = createWidget()
    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)

    closeAllModals()

    expect(postMessageSpy).toHaveBeenCalledWith(
      iframe.contentWindow,
      WidgetMethodsListen.CLOSE_ALL_MODALS,
      undefined,
      new URL(iframe.src).origin,
    )
  })
})

describe('createCowSwapWidget Solana opt-in', () => {
  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    jest.restoreAllMocks()
  })

  it('reloads the iframe with the Solana flag when enableSolana is turned on via updateParams', () => {
    const handler = createWidget()
    const iframe = handler.iframe

    expect(iframe.src).not.toContain('solanaEnabled')

    handler.updateParams({
      appCode: 'test-app',
      chainId: 1,
      tradeType: TradeType.SWAP,
      enableSolana: true,
    })

    expect(iframe.src).toBe('about:blank')

    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)
    iframe.dispatchEvent(new Event('load'))
    postMessageSpy.mockRestore()

    expect(iframe.src).toContain('solanaEnabled=true')
  })

  it('keeps the iframe when enableSolana is unchanged on updateParams', () => {
    const handler = createWidget(undefined, { enableSolana: true })
    const iframe = handler.iframe
    const srcBefore = iframe.src

    expect(srcBefore).toContain('solanaEnabled=true')

    handler.updateParams({
      appCode: 'test-app',
      chainId: 100,
      tradeType: TradeType.SWAP,
      enableSolana: true,
    })

    expect(iframe.src).toBe(srcBefore)
  })

  it('carries params that arrive while the reload is still parked on about:blank', () => {
    const handler = createWidget()
    const iframe = handler.iframe

    handler.updateParams({
      appCode: 'test-app',
      chainId: 1,
      tradeType: TradeType.SWAP,
      enableSolana: true,
    })

    expect(iframe.src).toBe('about:blank')

    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)

    handler.updateParams({
      appCode: 'test-app',
      chainId: 100,
      tradeType: TradeType.SWAP,
      enableSolana: true,
    })

    expect(iframe.src).toBe('about:blank')

    iframe.dispatchEvent(new Event('load'))
    postMessageSpy.mockRestore()

    expect(iframe.src).toContain('solanaEnabled=true')
    expect(iframe.src).toContain('/100/')
  })
})

describe('createCowSwapWidget Solana in dapp mode', () => {
  const DAPP_MODE_PARAMS: CowSwapWidgetParams = {
    appCode: 'test-app',
    chainId: 1,
    tradeType: TradeType.SWAP,
    enableSolana: true,
    standaloneMode: false,
  }

  function createDappModeWidget(solanaProvider?: SolanaProvider): CowSwapWidgetHandler {
    const container = document.createElement('div')
    document.body.appendChild(container)

    const handler = createCowSwapWidget(container, { params: DAPP_MODE_PARAMS, solanaProvider })
    widgetHandlers.push(handler)

    return handler
  }

  function createHostSolanaProvider(): SolanaProvider {
    return {
      connect: jest.fn(async () => []),
      disconnect: jest.fn(async () => void 0),
      signTransactions: jest.fn(async () => []),
    }
  }

  function finishIframeReload(iframe: HTMLIFrameElement): void {
    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)
    iframe.dispatchEvent(new Event('load'))
    postMessageSpy.mockRestore()
  }

  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    jest.restoreAllMocks()
  })

  it('offers Solana while the host has lent no wallet yet, as it does the EVM chains', () => {
    expect(createDappModeWidget().iframe.src).toContain('solanaEnabled=true')
  })

  it('enables Solana when the host lends a wallet at creation', () => {
    expect(createDappModeWidget(createHostSolanaProvider()).iframe.src).toContain('solanaEnabled=true')
  })

  it('reloads the iframe when the host lends a wallet later', () => {
    const handler = createDappModeWidget()
    const iframe = handler.iframe

    handler.updateSolanaProvider(createHostSolanaProvider())

    expect(iframe.src).toBe('about:blank')
    finishIframeReload(iframe)

    expect(iframe.src).toContain('solanaEnabled=true')
  })

  it('reloads the iframe when the host takes its wallet back, keeping Solana on offer', () => {
    const handler = createDappModeWidget(createHostSolanaProvider())
    const iframe = handler.iframe

    handler.updateSolanaProvider(undefined)

    expect(iframe.src).toBe('about:blank')
    finishIframeReload(iframe)

    expect(iframe.src).toContain('solanaEnabled=true')
  })

  it('reloads the iframe when the host swaps one wallet for another, so the account cannot go stale', () => {
    const handler = createDappModeWidget(createHostSolanaProvider())
    const iframe = handler.iframe

    handler.updateSolanaProvider(createHostSolanaProvider())

    expect(iframe.src).toBe('about:blank')
    finishIframeReload(iframe)

    expect(iframe.src).toContain('solanaEnabled=true')
  })

  it('keeps the iframe of a standalone widget when the host swaps its Solana wallet', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    const handler = createCowSwapWidget(container, {
      params: { ...DAPP_MODE_PARAMS, standaloneMode: true },
      solanaProvider: createHostSolanaProvider(),
    })
    widgetHandlers.push(handler)

    const srcBefore = handler.iframe.src

    // Standalone ignores `solanaProvider` — the widget owns its wallet there — so reloading for one
    // would throw away a trade the user is in the middle of for a wallet nothing will ever use.
    handler.updateSolanaProvider(createHostSolanaProvider())

    expect(handler.iframe.src).toBe(srcBefore)
  })

  it('serves the live document from the wallet it was lent', async () => {
    const provider = createHostSolanaProvider()
    const handler = createDappModeWidget(provider)

    dispatchSolanaRequest(handler.iframe.contentWindow, SolanaProviderMethod.SIGN_TRANSACTIONS)
    await Promise.resolve()

    expect(provider.signTransactions).toHaveBeenCalled()
  })

  it('leaves the document being replaced with no wallet to reach', async () => {
    const handler = createDappModeWidget(createHostSolanaProvider())
    // A same-origin navigation keeps one `Window`, so in a browser the outgoing document posts from
    // this very object; jsdom swaps it on `src`, which is why it is captured rather than re-read.
    const outgoingDocument = handler.iframe.contentWindow
    const nextProvider = createHostSolanaProvider()
    handler.updateSolanaProvider(nextProvider)

    // The outgoing document keeps running until the navigation commits, and a request it issued
    // under the old loan must not be answered with the wallet that replaced it.
    dispatchSolanaRequest(outgoingDocument, SolanaProviderMethod.CONNECT)
    await Promise.resolve()

    expect(nextProvider.connect).not.toHaveBeenCalled()
    // That request is still queued, and teardown fails it by posting into the window jsdom threw
    // away on `src` — which throws there, though not in a browser, where the window survives.
    jest.spyOn(iframeSolanaProviderTransport, 'postMessageToWindow').mockImplementation(() => void 0)
  })

  it('keeps the iframe when the host passes the same wallet again', () => {
    const solanaProvider = createHostSolanaProvider()
    const handler = createDappModeWidget(solanaProvider)
    const srcBefore = handler.iframe.src

    handler.updateSolanaProvider(solanaProvider)

    expect(handler.iframe.src).toBe(srcBefore)
  })

  it('ignores the host wallet in standalone mode, where the widget connects its own', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    const handler = createCowSwapWidget(container, {
      params: { ...DAPP_MODE_PARAMS, standaloneMode: true },
    })
    widgetHandlers.push(handler)

    expect(handler.iframe.src).toContain('solanaEnabled=true')
  })
})

describe('createCowSwapWidget rpcUrls', () => {
  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  it('reloads the iframe with the new rpcUrls when they change on updateParams', () => {
    const handler = createWidget(undefined, { standaloneMode: false })
    const iframe = handler.iframe

    handler.updateParams({
      appCode: 'test-app',
      chainId: 1,
      tradeType: TradeType.SWAP,
      standaloneMode: false,
      rpcUrls: { 1: 'https://eth.example.com' },
    })

    expect(iframe.src).toBe('about:blank')

    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)
    iframe.dispatchEvent(new Event('load'))
    postMessageSpy.mockRestore()

    expect(new URL(iframe.src.replace('/#/', '/')).searchParams.get('rpcUrls')).toBe('{"1":"https://eth.example.com"}')
  })

  it.each([
    [
      'replaced',
      (rpcUrls: Record<number, string>): void => void (rpcUrls[1] = 'https://eth-2.example.com'),
      '{"1":"https://eth-2.example.com","100":"https://gnosis.example.com"}',
    ],
    [
      'removed',
      (rpcUrls: Record<number, string>): void => void delete rpcUrls[1],
      '{"100":"https://gnosis.example.com"}',
    ],
  ])('reloads the iframe when an entry of a reused rpcUrls map is %s', (_, mutate, expectedRpcUrls) => {
    const rpcUrls: Record<number, string> = { 1: 'https://eth.example.com', 100: 'https://gnosis.example.com' }
    const params = { appCode: 'test-app', chainId: 1, tradeType: TradeType.SWAP, standaloneMode: false, rpcUrls }
    const handler = createWidget(undefined, params)
    const iframe = handler.iframe

    mutate(rpcUrls)
    handler.updateParams(params)

    expect(iframe.src).toBe('about:blank')

    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)
    iframe.dispatchEvent(new Event('load'))
    postMessageSpy.mockRestore()

    expect(new URL(iframe.src.replace('/#/', '/')).searchParams.get('rpcUrls')).toBe(expectedRpcUrls)
  })

  it('reloads with the latest rpcUrls when retrying after a loading error', () => {
    jest.useFakeTimers()
    jest.spyOn(console, 'error').mockImplementation(() => void 0)
    jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)
    const handler = createWidget(undefined, { standaloneMode: false })
    const iframe = handler.iframe

    handler.updateParams({
      appCode: 'test-app',
      chainId: 1,
      tradeType: TradeType.SWAP,
      standaloneMode: false,
      rpcUrls: { 1: 'https://eth.example.com' },
    })
    iframe.dispatchEvent(new Event('load'))
    iframe.dispatchEvent(new Event('error'))
    iframe.parentElement?.querySelector<HTMLButtonElement>('.cow-widget-loading-error button')?.click()
    jest.advanceTimersByTime(100)

    expect(new URL(iframe.src.replace('/#/', '/')).searchParams.get('rpcUrls')).toBe('{"1":"https://eth.example.com"}')
  })

  it('keeps the iframe when updateParams passes equal rpcUrls in a new object', () => {
    const handler = createWidget(undefined, { standaloneMode: false, rpcUrls: { 1: 'https://eth.example.com' } })
    const iframe = handler.iframe
    const srcBefore = iframe.src

    handler.updateParams({
      appCode: 'test-app',
      chainId: 100,
      tradeType: TradeType.SWAP,
      standaloneMode: false,
      rpcUrls: { 1: 'https://eth.example.com' },
    })

    expect(iframe.src).toBe(srcBefore)
  })
})

describe('createCowSwapWidget loading supervision', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
  })

  it('watches a replacement load, so a document that never comes up still reports an error', () => {
    const onLoadingError = jest.fn()
    const container = document.createElement('div')
    document.body.appendChild(container)

    const handler = createCowSwapWidget(container, {
      params: { appCode: 'test-app', chainId: 1, tradeType: TradeType.SWAP, standaloneMode: false, enableSolana: true },
      onLoadingError,
    })
    widgetHandlers.push(handler)

    // The first document comes up, which clears the deadline the widget was created with.
    emitWidgetEvent(handler.iframe, WidgetMethodsEmit.READY, {})
    jest.advanceTimersByTime(60_000)
    expect(onLoadingError).not.toHaveBeenCalled()

    // Swapping the host's wallet replaces the document. This one never says READY and never fires
    // an `error` event — without a deadline of its own the host would never hear about it.
    handler.updateSolanaProvider({ connect: jest.fn(), disconnect: jest.fn(), signTransactions: jest.fn() })
    jest.advanceTimersByTime(60_000)

    expect(onLoadingError).toHaveBeenCalled()
  })
})

describe('createCowSwapWidget params handshake', () => {
  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    jest.restoreAllMocks()
  })

  it('sends the params again when the widget announces it is listening', () => {
    const handler = createWidget(undefined, { standaloneMode: false, enableSolana: true })
    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)

    // The widget registers its listener while its bundle boots, which can land after the iframe's
    // own `load` — and the provider handoff reloads the document, widening that gap. Params posted
    // into that gap are gone for good, and a widget without them does not know it is in dapp mode.
    emitWidgetEvent(handler.iframe, WidgetMethodsEmit.READY, {})

    const sentParams = postMessageSpy.mock.calls.filter(([, method]) => method === WidgetMethodsListen.UPDATE_PARAMS)

    expect(sentParams.length).toBeGreaterThan(0)
  })

  it('answers every READY, so a reloaded document is not left without params', () => {
    const handler = createWidget(undefined, { standaloneMode: false, enableSolana: true })
    const postMessageSpy = jest.spyOn(widgetIframeTransport, 'postMessageToWindow').mockImplementation(() => void 0)

    emitWidgetEvent(handler.iframe, WidgetMethodsEmit.READY, {})
    const afterFirst = countParamsPosts(postMessageSpy)

    emitWidgetEvent(handler.iframe, WidgetMethodsEmit.READY, {})
    const afterSecond = countParamsPosts(postMessageSpy)

    expect(afterSecond).toBeGreaterThan(afterFirst)
  })

  it('calls onIframeReady for every document that comes up, and onReady only for the first', () => {
    const onReady = jest.fn()
    const onIframeReady = jest.fn()
    const container = document.createElement('div')
    document.body.appendChild(container)
    const handler = createCowSwapWidget(container, {
      params: { appCode: 'test-app', chainId: 1, standaloneMode: false, enableSolana: true },
      onReady,
      onIframeReady,
    })
    widgetHandlers.push(handler)

    emitWidgetEvent(handler.iframe, WidgetMethodsEmit.READY, {})
    emitWidgetEvent(handler.iframe, WidgetMethodsEmit.READY, {})

    expect(onIframeReady).toHaveBeenCalledTimes(2)
    expect(onReady).toHaveBeenCalledTimes(1)
  })
})

describe('createCowSwapWidget param validation', () => {
  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    jest.restoreAllMocks()
  })

  it('throws when disableWindowOpen is enabled outside dapp mode', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    expect(() =>
      createCowSwapWidget(container, {
        params: {
          appCode: 'test-app',
          chainId: 1,
          tradeType: TradeType.SWAP,
          disableWindowOpen: true,
        },
      }),
    ).toThrow('`disableWindowOpen: true` requires `standaloneMode: false`')

    expect(() =>
      createCowSwapWidget(container, {
        params: {
          appCode: 'test-app',
          chainId: 1,
          tradeType: TradeType.SWAP,
          disableWindowOpen: true,
          standaloneMode: true,
        },
      }),
    ).toThrow('`disableWindowOpen: true` requires `standaloneMode: false`')

    expect(container.querySelector('iframe')).toBeNull()
  })

  it('throws when lockChainId is enabled outside dapp mode', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    expect(() =>
      createCowSwapWidget(container, {
        params: {
          appCode: 'test-app',
          chainId: 1,
          tradeType: TradeType.SWAP,
          lockChainId: true,
        },
      }),
    ).toThrow('`lockChainId: true` requires `standaloneMode: false`')

    expect(() =>
      createCowSwapWidget(container, {
        params: {
          appCode: 'test-app',
          chainId: 1,
          tradeType: TradeType.SWAP,
          lockChainId: true,
          standaloneMode: true,
        },
      }),
    ).toThrow('`lockChainId: true` requires `standaloneMode: false`')

    expect(container.querySelector('iframe')).toBeNull()
  })

  it('throws when lockChainId is enabled without chainId', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    expect(() =>
      createCowSwapWidget(container, {
        params: {
          appCode: 'test-app',
          tradeType: TradeType.SWAP,
          lockChainId: true,
          standaloneMode: false,
        },
      }),
    ).toThrow('`lockChainId: true` requires `chainId`')

    expect(container.querySelector('iframe')).toBeNull()
  })

  it('throws when rpcUrls are set outside dapp mode', () => {
    expect(() => createWidget(undefined, { rpcUrls: { 1: 'https://eth.example.com' } })).toThrow(
      '`rpcUrls` requires `standaloneMode: false`',
    )
  })

  it.each([
    ['in dapp mode', { standaloneMode: false }],
    ['in standalone mode', {}],
  ])('treats an undefined rpcUrls entry as no override %s', (_, modeParams) => {
    expect(() => createWidget(undefined, { ...modeParams, rpcUrls: { 1: undefined } })).not.toThrow()
  })

  it.each(['http://eth.example.com', 'https:eth.example.com'])(
    'throws when an rpcUrls entry is not https: %s',
    (url) => {
      expect(() => createWidget(undefined, { standaloneMode: false, rpcUrls: { 1: url } })).toThrow(
        '`rpcUrls[1]` must be an https URL',
      )
    },
  )

  it('throws when updateParams enables disableWindowOpen outside dapp mode', () => {
    const { updateParams } = createWidget()

    expect(() =>
      updateParams({
        appCode: 'test-app',
        chainId: 1,
        tradeType: TradeType.SWAP,
        disableWindowOpen: true,
      }),
    ).toThrow('`disableWindowOpen: true` requires `standaloneMode: false`')
  })

  it('throws when updateParams enables lockChainId outside dapp mode', () => {
    const { updateParams } = createWidget()

    expect(() =>
      updateParams({
        appCode: 'test-app',
        chainId: 1,
        tradeType: TradeType.SWAP,
        lockChainId: true,
      }),
    ).toThrow('`lockChainId: true` requires `standaloneMode: false`')
  })

  it('throws when updateParams enables lockChainId without chainId', () => {
    const { updateParams } = createWidget()

    expect(() =>
      updateParams({
        appCode: 'test-app',
        tradeType: TradeType.SWAP,
        lockChainId: true,
        standaloneMode: false,
      }),
    ).toThrow('`lockChainId: true` requires `chainId`')
  })
})

describe('createCowSwapWidget loading recovery', () => {
  afterEach(() => {
    widgetHandlers.splice(0).forEach((handler) => handler.destroy())
    document.body.innerHTML = ''
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('still shows the loading error after ACTIVATE without READY', () => {
    jest.useFakeTimers()
    const container = document.createElement('div')
    document.body.appendChild(container)
    const onLoadingError = jest.fn()
    const handler = createCowSwapWidget(container, {
      params: { appCode: 'widget-test', baseUrl: 'https://swap.cow.fi' },
      onLoadingError,
    })
    widgetHandlers.push(handler)

    const iframe = getIframe(container)
    emitWidgetEvent(iframe, WidgetMethodsEmit.ACTIVATE, {})

    jest.advanceTimersByTime(60_000)

    expect(onLoadingError).toHaveBeenCalledTimes(1)
    expect(container.querySelector('.cow-widget-loading-error')).not.toBeNull()
    expect(iframe.style.display).toBe('none')
  })

  it('does not show the loading error when READY arrives before the timeout', () => {
    jest.useFakeTimers()
    const container = document.createElement('div')
    document.body.appendChild(container)
    const onLoadingError = jest.fn()
    const onReady = jest.fn()
    const handler = createCowSwapWidget(container, {
      params: { appCode: 'widget-test', baseUrl: 'https://swap.cow.fi' },
      onLoadingError,
      onReady,
    })
    widgetHandlers.push(handler)

    emitWidgetEvent(getIframe(container), WidgetMethodsEmit.READY, {})

    jest.advanceTimersByTime(60_000)

    expect(onReady).toHaveBeenCalledTimes(1)
    expect(onLoadingError).not.toHaveBeenCalled()
    expect(container.querySelector('.cow-widget-loading-error')).toBeNull()
  })

  it('keeps the loading error after ACTIVATE once the timeout has fired', () => {
    jest.useFakeTimers()
    jest.spyOn(console, 'error').mockImplementation(() => void 0)
    const container = document.createElement('div')
    document.body.appendChild(container)
    const handler = createCowSwapWidget(container, {
      params: { appCode: 'widget-test', baseUrl: 'https://swap.cow.fi' },
    })
    widgetHandlers.push(handler)

    const iframe = getIframe(container)
    iframe.style.display = 'block'

    jest.advanceTimersByTime(60_000)

    expect(container.querySelector('.cow-widget-loading-error')).not.toBeNull()
    expect(iframe.style.display).toBe('none')

    emitWidgetEvent(iframe, WidgetMethodsEmit.ACTIVATE, {})

    expect(container.querySelector('.cow-widget-loading-error')).not.toBeNull()
    expect(iframe.style.display).toBe('none')
  })

  it('clears the loading error and restores the iframe after READY', () => {
    jest.useFakeTimers()
    jest.spyOn(console, 'error').mockImplementation(() => void 0)
    const container = document.createElement('div')
    document.body.appendChild(container)
    const handler = createCowSwapWidget(container, {
      params: { appCode: 'widget-test', baseUrl: 'https://swap.cow.fi' },
    })
    widgetHandlers.push(handler)

    const iframe = getIframe(container)
    iframe.style.display = 'block'

    jest.advanceTimersByTime(60_000)

    expect(container.querySelector('.cow-widget-loading-error')).not.toBeNull()
    expect(iframe.style.display).toBe('none')

    emitWidgetEvent(iframe, WidgetMethodsEmit.READY, {})

    expect(iframe.style.display).toBe('block')
    expect(
      container.querySelector('.cow-widget-loading-error')?.classList.contains('cow-widget-loading-error-leave'),
    ).toBe(true)

    jest.advanceTimersByTime(320)

    expect(container.querySelector('.cow-widget-loading-error')).toBeNull()
  })

  it('goes on watching a replacement load the host starts from onReady', () => {
    jest.useFakeTimers()
    const container = document.createElement('div')
    document.body.appendChild(container)
    const onLoadingError = jest.fn()
    const solanaProvider = { connect: async () => [], disconnect: async () => void 0, signTransactions: async () => [] }
    const nextSolanaProvider = { ...solanaProvider }
    const handler: CowSwapWidgetHandler = createCowSwapWidget(container, {
      params: { appCode: 'widget-test', baseUrl: 'https://swap.cow.fi', standaloneMode: false },
      solanaProvider,
      onLoadingError,
      // Lending a different wallet from here reloads the iframe, and the replacement needs a
      // deadline of its own — the one this READY cleared belonged to the document being replaced.
      onReady: () => handler.updateSolanaProvider(nextSolanaProvider),
    })
    widgetHandlers.push(handler)

    emitWidgetEvent(getIframe(container), WidgetMethodsEmit.READY, {})

    jest.advanceTimersByTime(60_000)

    expect(onLoadingError).toHaveBeenCalledTimes(1)
  })
})

function countParamsPosts(spy: jest.SpyInstance): number {
  return spy.mock.calls.filter(([, method]) => method === WidgetMethodsListen.UPDATE_PARAMS).length
}

function createWidget(
  baseUrl?: string,
  extraParams?: Partial<CowSwapWidgetParams>,
  enableSafeSdkBridge?: boolean,
): CowSwapWidgetHandler {
  const container = document.createElement('div')
  document.body.appendChild(container)

  const widgetHandler = createCowSwapWidget(container, {
    params: {
      appCode: 'test-app',
      baseUrl,
      chainId: 1,
      tradeType: TradeType.SWAP,
      ...extraParams,
    },
    enableSafeSdkBridge,
  })

  widgetHandlers.push(widgetHandler)

  return widgetHandler
}

function dispatchInterceptWindowOpen(href: string, origin = 'https://swap.cow.fi', iframe: HTMLIFrameElement): void {
  const event = new MessageEvent('message', {
    origin,
    source: iframe.contentWindow,
    data: {
      key: widgetIframeTransport.key,
      method: WidgetMethodsEmit.INTERCEPT_WINDOW_OPEN,
      href,
      target: '_blank',
      rel: 'noopener',
    },
  })

  Object.defineProperty(event, 'source', {
    configurable: true,
    value: iframe.contentWindow,
  })

  window.dispatchEvent(event)
}

function dispatchSafeSdkRequest(iframe: HTMLIFrameElement): void {
  const event = new MessageEvent('message', {
    origin: 'https://swap.cow.fi',
    source: iframe.contentWindow,
    data: {
      id: 'safe-request-id',
      method: 'getSafeInfo',
      params: {},
      env: {
        sdkVersion: '1.0.0',
      },
    },
  })

  Object.defineProperty(event, 'source', {
    configurable: true,
    value: iframe.contentWindow,
  })

  window.dispatchEvent(event)
}

function dispatchSolanaRequest(source: Window | null, method: SolanaProviderMethod): void {
  const event = new MessageEvent('message', {
    origin: 'https://swap.cow.fi',
    data: {
      key: iframeSolanaProviderTransport.key,
      method: IframeSolanaProviderEvents.SOLANA_PROVIDER_REQUEST,
      solanaRequest: { id: 1, method, transactions: [Uint8Array.from([0])], account: 'So1anaAccount' },
    },
  })

  Object.defineProperty(event, 'source', { configurable: true, value: source })

  window.dispatchEvent(event)
}

function emitWidgetEvent(iframe: HTMLIFrameElement, method: WidgetMethodsEmit, payload: object): void {
  const origin = new URL(iframe.src).origin
  const event = new MessageEvent('message', {
    origin,
    data: {
      key: widgetIframeTransport.key,
      method,
      ...payload,
    },
  })

  Object.defineProperty(event, 'source', {
    configurable: true,
    value: iframe.contentWindow,
  })

  window.dispatchEvent(event)
}

function getIframe(container: HTMLElement): HTMLIFrameElement {
  const iframe = container.querySelector('iframe')

  if (!iframe) {
    throw new Error('Expected iframe to be created')
  }

  return iframe
}
