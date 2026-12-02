import { getBridgeDestinationFromAppData } from './getBridgeDestinationFromAppData'

const SOLANA_CHAIN_ID = 1000000001
const SOLANA_NATIVE = '11111111111111111111111111111111'

function buildAppData(bridging: Record<string, unknown> | undefined): string {
  return JSON.stringify({ version: '1.16.0', metadata: bridging ? { bridging } : {} })
}

function buildBridging(quoteBody?: unknown): Record<string, unknown> {
  return {
    providerId: 'cow-sdk://bridging/providers/near-intents',
    destinationChainId: String(SOLANA_CHAIN_ID),
    destinationTokenAddress: SOLANA_NATIVE,
    ...(quoteBody === undefined
      ? {}
      : { quoteBody: typeof quoteBody === 'string' ? quoteBody : JSON.stringify(quoteBody) }),
  }
}

describe('getBridgeDestinationFromAppData', () => {
  it('reads the NEAR Intents amountOut estimate', () => {
    const appData = buildAppData(buildBridging({ amountOut: '23884557304', amountIn: '999784178283118085' }))

    expect(getBridgeDestinationFromAppData(appData)).toEqual({
      chainId: SOLANA_CHAIN_ID,
      tokenAddress: SOLANA_NATIVE,
      estimatedAmount: '23884557304',
    })
  })

  it('reads the Bungee route output amount estimate', () => {
    const appData = buildAppData(buildBridging({ route: { output: { amount: '1000500' } } }))

    expect(getBridgeDestinationFromAppData(appData)?.estimatedAmount).toBe('1000500')
  })

  it('returns no estimate when the quote has no output amount (Across)', () => {
    const appData = buildAppData(buildBridging({ totalRelayFee: { pct: '1', total: '2' }, timestamp: '1' }))

    expect(getBridgeDestinationFromAppData(appData)).toEqual({
      chainId: SOLANA_CHAIN_ID,
      tokenAddress: SOLANA_NATIVE,
      estimatedAmount: undefined,
    })
  })

  it('returns no estimate when there is no quoteBody', () => {
    expect(getBridgeDestinationFromAppData(buildAppData(buildBridging()))?.estimatedAmount).toBeUndefined()
  })

  it.each([
    ['malformed JSON', '{not json'],
    ['non-numeric amountOut', { amountOut: '23.88' }],
    ['number amountOut', { amountOut: 23884557304 }],
    ['null route', { route: null }],
    ['primitive quote', 'null'],
  ])('ignores a %s quoteBody', (_, quoteBody) => {
    const result = getBridgeDestinationFromAppData(buildAppData(buildBridging(quoteBody)))

    expect(result?.chainId).toBe(SOLANA_CHAIN_ID)
    expect(result?.estimatedAmount).toBeUndefined()
  })

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['empty string', ''],
    ['invalid JSON', '{'],
    ['appData without bridging', buildAppData(undefined)],
    ['appData without metadata', JSON.stringify({ version: '1.16.0' })],
    ['non-numeric destination chain', buildAppData({ ...buildBridging(), destinationChainId: 'solana' })],
    ['missing destination token', buildAppData({ ...buildBridging(), destinationTokenAddress: '' })],
    ['non-string destination token', buildAppData({ ...buildBridging(), destinationTokenAddress: { x: 1 } })],
  ])('returns undefined for %s', (_, fullAppData) => {
    expect(getBridgeDestinationFromAppData(fullAppData)).toBeUndefined()
  })
})
