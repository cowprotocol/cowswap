import { getBridgeDestinationFromAppData } from './getBridgeDestinationFromAppData'

const SOLANA_CHAIN_ID = 1000000001
const SOLANA_NATIVE = '11111111111111111111111111111111'
const SOLANA_RECIPIENT = 'AwardVwXauUJK8KNdsPij6i5qBoiZjtDPpXfTNkUrGVx'
const EVM_RECIPIENT = '0xa03be496e67ec29bc62f01a428683d7f9c204930'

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
  it('reads the NEAR Intents minAmountOut, which CoW Swap shows as Min. to receive', () => {
    const appData = buildAppData(
      buildBridging({
        amountOut: '23884557304',
        minAmountOut: '23765134517',
        amountIn: '999784178283118085',
        recipient: SOLANA_RECIPIENT,
        recipientType: 'DESTINATION_CHAIN',
      }),
    )

    expect(getBridgeDestinationFromAppData(appData)).toEqual({
      chainId: SOLANA_CHAIN_ID,
      tokenAddress: SOLANA_NATIVE,
      estimatedAmount: '23765134517',
      recipient: SOLANA_RECIPIENT,
    })
  })

  it('falls back to the NEAR Intents amountOut when there is no minAmountOut', () => {
    const appData = buildAppData(buildBridging({ amountOut: '23884557304' }))

    expect(getBridgeDestinationFromAppData(appData)?.estimatedAmount).toBe('23884557304')
  })

  it('reads the Bungee route output amount estimate', () => {
    const appData = buildAppData(
      buildBridging({ receiverAddress: EVM_RECIPIENT, route: { output: { amount: '1000500' } } }),
    )

    expect(getBridgeDestinationFromAppData(appData)).toMatchObject({
      estimatedAmount: '1000500',
      recipient: EVM_RECIPIENT,
    })
  })

  it('returns no estimate when the quote has no output amount (Across)', () => {
    const appData = buildAppData(buildBridging({ totalRelayFee: { pct: '1', total: '2' }, timestamp: '1' }))

    expect(getBridgeDestinationFromAppData(appData)).toEqual({
      chainId: SOLANA_CHAIN_ID,
      tokenAddress: SOLANA_NATIVE,
      estimatedAmount: undefined,
      recipient: undefined,
    })
  })

  it('ignores a NEAR Intents recipient that is not on the destination chain', () => {
    const appData = buildAppData(buildBridging({ recipient: EVM_RECIPIENT, recipientType: 'ORIGIN_CHAIN' }))

    expect(getBridgeDestinationFromAppData(appData)?.recipient).toBeUndefined()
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
    ['empty destination chain', buildAppData({ ...buildBridging(), destinationChainId: '' })],
    ['zero destination chain', buildAppData({ ...buildBridging(), destinationChainId: '0' })],
    ['negative destination chain', buildAppData({ ...buildBridging(), destinationChainId: '-1' })],
    ['missing destination token', buildAppData({ ...buildBridging(), destinationTokenAddress: '' })],
    ['non-string destination token', buildAppData({ ...buildBridging(), destinationTokenAddress: { x: 1 } })],
  ])('returns undefined for %s', (_, fullAppData) => {
    expect(getBridgeDestinationFromAppData(fullAppData)).toBeUndefined()
  })
})
