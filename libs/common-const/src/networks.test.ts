/**
 * @jest-environment jsdom
 */

type NetworksModule = typeof import('./networks')

const WIDGET_HASH = '#/1/widget/swap/_/_?palette=null'
const ETH_RPC = 'https://eth.integrator.example/key'

describe('RPC_URLS widget override', () => {
  const originalSelf = Object.getOwnPropertyDescriptor(window, 'self')

  afterEach(() => {
    if (originalSelf) Object.defineProperty(window, 'self', originalSelf)
    window.location.hash = ''
  })

  it('uses the integrator RPC for the listed chains when framed in widget mode', () => {
    const baseline = loadNetworks()

    const networks = loadNetworks({ framed: true, hash: widgetHash({ 1: ETH_RPC }) })

    expect(networks.RPC_URLS[1]).toBe(ETH_RPC)
    expect(networks.RPC_URLS[100]).toBe(baseline.RPC_URLS[100])
    expect(networks.HAS_WIDGET_RPC_URLS).toBe(true)
  })

  it('ignores the override when the page is not framed', () => {
    const networks = loadNetworks({ framed: false, hash: widgetHash({ 1: ETH_RPC }) })

    expect(networks.RPC_URLS[1]).not.toBe(ETH_RPC)
    expect(networks.HAS_WIDGET_RPC_URLS).toBe(false)
  })

  it.each([
    ['a regular trade route', '#/1/swap/_/_'],
    ['a token named widget in the buy slot', '#/1/swap/_/widget'],
    ['a token named widget in the sell slot', '#/1/swap/widget/_'],
    ['widget in the query only', '#/1/swap/_/_?from=/widget/'],
  ])('ignores the override on %s', (_, route) => {
    const separator = route.includes('?') ? '&' : '?'
    const hash = `${route}${separator}rpcUrls=${encodeURIComponent(JSON.stringify({ 1: ETH_RPC }))}`

    const networks = loadNetworks({ framed: true, hash })

    expect(networks.RPC_URLS[1]).not.toBe(ETH_RPC)
    expect(networks.HAS_WIDGET_RPC_URLS).toBe(false)
  })

  it('drops non-https entries and unknown chains, keeping the valid ones', () => {
    const networks = loadNetworks({
      framed: true,
      hash: widgetHash({ 1: ETH_RPC, 100: 'http://gnosis.integrator.example', 999: 'https://unknown.example' }),
    })

    expect(networks.RPC_URLS[1]).toBe(ETH_RPC)
    expect(networks.RPC_URLS[100]).not.toBe('http://gnosis.integrator.example')
    expect(Object.values(networks.RPC_URLS)).not.toContain('https://unknown.example')
  })

  it.each(['constructor', '__proto__'])('ignores the inherited key %s as a chain id', (key) => {
    const hash = `${WIDGET_HASH}&rpcUrls=${encodeURIComponent(`{"${key}":"${ETH_RPC}"}`)}`

    const networks = loadNetworks({ framed: true, hash })

    expect(networks.HAS_WIDGET_RPC_URLS).toBe(false)
  })

  it('ignores a malformed rpcUrls param', () => {
    const networks = loadNetworks({ framed: true, hash: `${WIDGET_HASH}&rpcUrls=%7Bnot-json` })

    expect(networks.HAS_WIDGET_RPC_URLS).toBe(false)
  })

  function widgetHash(rpcUrls: Record<number, string>): string {
    return `${WIDGET_HASH}&rpcUrls=${encodeURIComponent(JSON.stringify(rpcUrls))}`
  }

  function loadNetworks({ framed = false, hash = '' }: { framed?: boolean; hash?: string } = {}): NetworksModule {
    window.location.hash = hash
    if (framed) Object.defineProperty(window, 'self', { configurable: true, value: {} })

    let networks: NetworksModule | undefined
    jest.isolateModules(() => {
      networks = jest.requireActual<NetworksModule>('./networks')
    })

    if (!networks) throw new Error('networks module failed to load')

    return networks
  }
})
