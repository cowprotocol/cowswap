import { EthereumProviderWithRemoveListener, IframeRpcProviderBridge } from './IframeRpcProviderBridge'
import { IframeRpcProviderEvents, iframeRpcProviderTransport } from './iframeRpcProviderEvents'

interface MockEthereumProvider extends EthereumProviderWithRemoveListener {
  removeListener: jest.Mock
  request: jest.Mock
}

interface MockIframeWindow {
  postMessage: jest.Mock
}

const TRUSTED_ORIGIN = 'https://swap.cow.fi'

function createIframeWindow(): MockIframeWindow {
  return {
    postMessage: jest.fn(),
  }
}

function createMockProvider(result: unknown = '0x1'): MockEthereumProvider {
  return {
    on: jest.fn(),
    removeListener: jest.fn(),
    request: jest.fn(async () => result),
  }
}

function dispatchBridgeMessage({
  data,
  origin = TRUSTED_ORIGIN,
  source,
}: {
  data: unknown
  origin?: string
  source: MessageEventSource | null
}): void {
  window.dispatchEvent(new MessageEvent('message', { data, origin, source }))
}

function dispatchMetaInfoRequest(source: MessageEventSource | null, origin = TRUSTED_ORIGIN): void {
  dispatchBridgeMessage({
    data: {
      key: iframeRpcProviderTransport.key,
      method: IframeRpcProviderEvents.REQUEST_PROVIDER_META_INFO,
    },
    origin,
    source,
  })
}

function dispatchRpcRequest(
  source: MessageEventSource | null,
  id: number,
  method = 'eth_sendTransaction',
  origin = TRUSTED_ORIGIN,
): void {
  dispatchBridgeMessage({
    data: {
      key: iframeRpcProviderTransport.key,
      method: IframeRpcProviderEvents.PROVIDER_RPC_REQUEST,
      rpcRequest: {
        jsonrpc: '2.0',
        id,
        method,
        params: [],
      },
    },
    origin,
    source,
  })
}

describe('IframeRpcProviderBridge', () => {
  const activeBridges: IframeRpcProviderBridge[] = []

  afterEach(() => {
    activeBridges.splice(0).forEach((bridge) => bridge.disconnect())
  })

  function trackBridge(bridge: IframeRpcProviderBridge): IframeRpcProviderBridge {
    activeBridges.push(bridge)
    return bridge
  }

  it('forwards an RPC request once and posts the provider response back to the iframe', async () => {
    const iframeWindow = createIframeWindow()
    const provider = createMockProvider('0xabc')
    const bridge = trackBridge(new IframeRpcProviderBridge(iframeWindow as unknown as Window, TRUSTED_ORIGIN))

    bridge.onConnect(provider)
    dispatchRpcRequest(iframeWindow as unknown as Window, 1, 'eth_accounts')

    await Promise.resolve()

    expect(provider.request).toHaveBeenCalledTimes(1)
    expect(provider.request).toHaveBeenCalledWith({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_accounts',
      params: [],
    })
    expect(iframeWindow.postMessage).toHaveBeenCalledTimes(1)
    expect(iframeWindow.postMessage).toHaveBeenCalledWith(
      {
        key: iframeRpcProviderTransport.key,
        method: IframeRpcProviderEvents.PROVIDER_RPC_RESPONSE,
        rpcResponse: {
          jsonrpc: '2.0',
          id: 1,
          result: '0xabc',
        },
      },
      TRUSTED_ORIGIN,
    )
  })

  it('does not accumulate duplicate RPC listeners across repeated disconnect and onConnect cycles', async () => {
    const iframeWindow = createIframeWindow()
    const bridge = trackBridge(new IframeRpcProviderBridge(iframeWindow as unknown as Window, TRUSTED_ORIGIN))
    const providers = [
      createMockProvider('0x1'),
      createMockProvider('0x2'),
      createMockProvider('0x3'),
      createMockProvider('0x4'),
    ]

    for (const provider of providers) {
      bridge.disconnect()
      bridge.onConnect(provider)
    }

    dispatchRpcRequest(iframeWindow as unknown as Window, 42, 'eth_sendTransaction')
    await Promise.resolve()

    expect(providers[0].request).not.toHaveBeenCalled()
    expect(providers[1].request).not.toHaveBeenCalled()
    expect(providers[2].request).not.toHaveBeenCalled()
    expect(providers[3].request).toHaveBeenCalledTimes(1)
    expect(iframeWindow.postMessage).toHaveBeenCalledTimes(1)
  })

  it('does not accumulate duplicate provider meta-info listeners across reconnect cycles', () => {
    const iframeWindow = createIframeWindow()
    const bridge = trackBridge(new IframeRpcProviderBridge(iframeWindow as unknown as Window, TRUSTED_ORIGIN))

    bridge.onConnect(createMockProvider())
    bridge.disconnect()
    bridge.onConnect(createMockProvider())
    bridge.disconnect()
    bridge.onConnect(createMockProvider())

    dispatchMetaInfoRequest(iframeWindow as unknown as Window)

    expect(iframeWindow.postMessage).toHaveBeenCalledTimes(1)
    expect(iframeWindow.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        key: iframeRpcProviderTransport.key,
        method: IframeRpcProviderEvents.SEND_PROVIDER_META_INFO,
      }),
      TRUSTED_ORIGIN,
    )
  })

  it('keeps handling RPC and meta-info requests once when reconnecting directly via onConnect without disconnect', async () => {
    const iframeWindow = createIframeWindow()
    const firstProvider = createMockProvider('0xfirst')
    const secondProvider = createMockProvider('0xsecond')
    const bridge = trackBridge(new IframeRpcProviderBridge(iframeWindow as unknown as Window, TRUSTED_ORIGIN))

    bridge.onConnect(firstProvider)
    bridge.onConnect(secondProvider)

    expect(firstProvider.removeListener).toHaveBeenCalled()

    dispatchRpcRequest(iframeWindow as unknown as Window, 7, 'eth_sendTransaction')
    await Promise.resolve()

    expect(firstProvider.request).not.toHaveBeenCalled()
    expect(secondProvider.request).toHaveBeenCalledTimes(1)

    dispatchMetaInfoRequest(iframeWindow as unknown as Window)

    expect(iframeWindow.postMessage).toHaveBeenCalledTimes(2)
  })

  it('stops handling and queuing RPC messages after disconnect and allows repeated disconnect calls', async () => {
    const iframeWindow = createIframeWindow()
    const firstProvider = createMockProvider('0x1')
    const secondProvider = createMockProvider('0x2')
    const bridge = trackBridge(new IframeRpcProviderBridge(iframeWindow as unknown as Window, TRUSTED_ORIGIN))

    bridge.onConnect(firstProvider)
    bridge.disconnect()
    bridge.disconnect()

    dispatchRpcRequest(iframeWindow as unknown as Window, 9, 'eth_sendTransaction')
    dispatchMetaInfoRequest(iframeWindow as unknown as Window)
    await Promise.resolve()

    expect(firstProvider.request).not.toHaveBeenCalled()
    expect(iframeWindow.postMessage).not.toHaveBeenCalled()

    bridge.onConnect(secondProvider)
    await Promise.resolve()

    expect(secondProvider.request).not.toHaveBeenCalled()
  })

  it('isolates listener cleanup between independent bridges sharing the same window', async () => {
    const iframeWindowA = createIframeWindow()
    const iframeWindowB = createIframeWindow()
    const providerA = createMockProvider('0xa')
    const providerB = createMockProvider('0xb')
    const bridgeA = trackBridge(new IframeRpcProviderBridge(iframeWindowA as unknown as Window, TRUSTED_ORIGIN))
    const bridgeB = trackBridge(new IframeRpcProviderBridge(iframeWindowB as unknown as Window, TRUSTED_ORIGIN))

    bridgeA.onConnect(providerA)
    bridgeB.onConnect(providerB)
    bridgeA.disconnect()

    dispatchRpcRequest(iframeWindowA as unknown as Window, 10)
    dispatchRpcRequest(iframeWindowB as unknown as Window, 11)
    await Promise.resolve()

    expect(providerA.request).not.toHaveBeenCalled()
    expect(providerB.request).toHaveBeenCalledTimes(1)
  })

  it('rejects RPC messages from untrusted origins or mismatched sources after reconnect', async () => {
    const iframeWindow = createIframeWindow()
    const wrongSource = createIframeWindow()
    const provider = createMockProvider('0x1')
    const bridge = trackBridge(new IframeRpcProviderBridge(iframeWindow as unknown as Window, TRUSTED_ORIGIN))

    bridge.onConnect(createMockProvider('0x0'))
    bridge.disconnect()
    bridge.onConnect(provider)

    dispatchRpcRequest(iframeWindow as unknown as Window, 12, 'eth_sendTransaction', 'https://evil.example')
    dispatchRpcRequest(wrongSource as unknown as Window, 13, 'eth_sendTransaction', TRUSTED_ORIGIN)
    await Promise.resolve()

    expect(provider.request).not.toHaveBeenCalled()
    expect(iframeWindow.postMessage).not.toHaveBeenCalled()
  })
})
