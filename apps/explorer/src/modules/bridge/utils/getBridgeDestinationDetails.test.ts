import { BridgeStatus, CrossChainOrder } from '@cowprotocol/sdk-bridging'

import { Order, OrderStatus } from 'api/operator'

import { getBridgeDestinationDetails, isBridgeTabReady } from './getBridgeDestinationDetails'

import { RICH_ORDER } from '../../../test/data/operator'

const DESTINATION_CHAIN_ID = 8453
const DESTINATION_TOKEN = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'
const APP_DATA_RECIPIENT = '0xd0e93cd8462a9abb41d3713e4376904420fd0ae0'
const SETTLED_RECIPIENT = '0x9fa3c00a92ec5f96b1ad2527ab41b3932efeda58'
const ESTIMATED_AMOUNT = '1000500'
const OUTPUT_AMOUNT = '1000123'

const FULL_APP_DATA = JSON.stringify({
  version: '1.16.0',
  metadata: {
    bridging: {
      providerId: 'cow-sdk://bridging/providers/bungee',
      destinationChainId: String(DESTINATION_CHAIN_ID),
      destinationTokenAddress: DESTINATION_TOKEN,
      quoteBody: JSON.stringify({
        receiverAddress: APP_DATA_RECIPIENT,
        route: { output: { amount: ESTIMATED_AMOUNT } },
      }),
    },
  },
})

function buildCrossChainOrder(status: BridgeStatus | undefined, recipient = SETTLED_RECIPIENT): CrossChainOrder {
  return {
    statusResult: { status },
    bridgingParams: {
      destinationChainId: DESTINATION_CHAIN_ID,
      outputTokenAddress: DESTINATION_TOKEN,
      outputAmount: BigInt(OUTPUT_AMOUNT),
      recipient,
    },
  } as unknown as CrossChainOrder
}

function buildOrder(status: OrderStatus, partiallyFilled = false): Order {
  return { ...RICH_ORDER, status, partiallyFilled, fullAppData: FULL_APP_DATA }
}

describe('getBridgeDestinationDetails', () => {
  it('uses the appData quote before the swap settles', () => {
    expect(getBridgeDestinationDetails(buildOrder(OrderStatus.Open), null)).toEqual({
      chainId: DESTINATION_CHAIN_ID,
      tokenAddress: DESTINATION_TOKEN,
      amount: ESTIMATED_AMOUNT,
      isEstimated: true,
      failedStatus: undefined,
      recipient: APP_DATA_RECIPIENT,
    })
  })

  it.each([BridgeStatus.IN_PROGRESS, BridgeStatus.UNKNOWN])(
    'keeps the signed minimum from appData as the estimate while the bridge is %s',
    (status) => {
      expect(getBridgeDestinationDetails(buildOrder(OrderStatus.Filled), buildCrossChainOrder(status))).toMatchObject({
        amount: ESTIMATED_AMOUNT,
        isEstimated: true,
        failedStatus: undefined,
        recipient: SETTLED_RECIPIENT,
      })
    },
  )

  it('falls back to the bridge output amount when appData has no estimate', () => {
    const order = { ...buildOrder(OrderStatus.Filled), fullAppData: null }

    expect(getBridgeDestinationDetails(order, buildCrossChainOrder(BridgeStatus.IN_PROGRESS))).toMatchObject({
      amount: OUTPUT_AMOUNT,
      isEstimated: true,
    })
  })

  it('shows the received amount once the bridge is executed', () => {
    expect(
      getBridgeDestinationDetails(buildOrder(OrderStatus.Filled), buildCrossChainOrder(BridgeStatus.EXECUTED)),
    ).toMatchObject({ amount: OUTPUT_AMOUNT, isEstimated: false, failedStatus: undefined })
  })

  it.each([BridgeStatus.REFUND, BridgeStatus.EXPIRED])('hides the amount when the bridge is %s', (status) => {
    expect(getBridgeDestinationDetails(buildOrder(OrderStatus.Filled), buildCrossChainOrder(status))).toMatchObject({
      amount: undefined,
      failedStatus: status,
    })
  })

  it('falls back to the appData recipient when the settled recipient is the zero address', () => {
    const crossChainOrder = buildCrossChainOrder(BridgeStatus.IN_PROGRESS, '0x0000000000000000000000000000000000000000')

    expect(getBridgeDestinationDetails(buildOrder(OrderStatus.Filled), crossChainOrder)?.recipient).toBe(
      APP_DATA_RECIPIENT,
    )
  })

  it('returns undefined without appData or bridge data', () => {
    expect(getBridgeDestinationDetails({ ...RICH_ORDER, fullAppData: null }, null)).toBeUndefined()
  })
})

describe('isBridgeTabReady', () => {
  it.each([OrderStatus.Signing, OrderStatus.Open, OrderStatus.Cancelled, OrderStatus.Expired])(
    'is false for a %s order',
    (status) => {
      expect(isBridgeTabReady(buildOrder(status), buildCrossChainOrder(BridgeStatus.IN_PROGRESS))).toBe(false)
    },
  )

  it('is false for a filled order whose bridge status has not loaded', () => {
    expect(isBridgeTabReady(buildOrder(OrderStatus.Filled), null)).toBe(false)
    expect(isBridgeTabReady(buildOrder(OrderStatus.Filled), buildCrossChainOrder(undefined))).toBe(false)
  })

  it.each([BridgeStatus.IN_PROGRESS, BridgeStatus.EXECUTED, BridgeStatus.REFUND, BridgeStatus.EXPIRED])(
    'is true for a filled order with a %s bridge',
    (status) => {
      expect(isBridgeTabReady(buildOrder(OrderStatus.Filled), buildCrossChainOrder(status))).toBe(true)
    },
  )

  it('is true for a partially filled order with a bridge status', () => {
    expect(isBridgeTabReady(buildOrder(OrderStatus.Open, true), buildCrossChainOrder(BridgeStatus.IN_PROGRESS))).toBe(
      true,
    )
  })
})
