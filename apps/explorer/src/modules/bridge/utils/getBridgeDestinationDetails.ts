import { ZERO_ADDRESS } from '@cowprotocol/common-const'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { BridgeStatus, CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { Nullish } from '@cowprotocol/types'

import { Order, OrderStatus } from 'api/operator'

import { AppDataBridgeDestination, getBridgeDestinationFromAppData } from './getBridgeDestinationFromAppData'

export interface BridgeDestinationDetails {
  chainId: number
  tokenAddress: string
  amount: string | undefined
  isEstimated: boolean
  failedStatus: BridgeStatus | undefined
  recipient: string | undefined
}

const FAILED_BRIDGE_STATUSES = [BridgeStatus.EXPIRED, BridgeStatus.REFUND]

export function getBridgeDestinationDetails(
  order: Order,
  crossChainOrder: Nullish<CrossChainOrder>,
): BridgeDestinationDetails | undefined {
  const fromAppData = getBridgeDestinationFromAppData(order.fullAppData)
  const destination = getDestination(crossChainOrder, fromAppData)

  if (!destination) return undefined

  return {
    ...destination,
    ...getBridgeAmount(crossChainOrder, fromAppData?.estimatedAmount),
    recipient: getSettledRecipient(crossChainOrder?.bridgingParams.recipient) ?? fromAppData?.recipient,
  }
}

export function isBridgeTabReady(order: Order, crossChainOrder: Nullish<CrossChainOrder>): boolean {
  const isSwapComplete = order.status === OrderStatus.Filled || order.partiallyFilled

  return isSwapComplete && !!crossChainOrder?.statusResult.status
}

function getBridgeAmount(
  crossChainOrder: Nullish<CrossChainOrder>,
  estimatedAmount: string | undefined,
): Pick<BridgeDestinationDetails, 'amount' | 'isEstimated' | 'failedStatus'> {
  const bridgeStatus = crossChainOrder?.statusResult.status
  const outputAmount = crossChainOrder?.bridgingParams.outputAmount?.toString()
  const isBridgeExecuted = bridgeStatus === BridgeStatus.EXECUTED && !!outputAmount
  const failedStatus = bridgeStatus && FAILED_BRIDGE_STATUSES.includes(bridgeStatus) ? bridgeStatus : undefined

  const amount = isBridgeExecuted ? outputAmount : (estimatedAmount ?? outputAmount)

  return {
    amount: failedStatus ? undefined : amount,
    isEstimated: !isBridgeExecuted,
    failedStatus,
  }
}

function getDestination(
  crossChainOrder: Nullish<CrossChainOrder>,
  fromAppData: AppDataBridgeDestination | undefined,
): Pick<BridgeDestinationDetails, 'chainId' | 'tokenAddress'> | undefined {
  const bridgingParams = crossChainOrder?.bridgingParams
  const chainId = bridgingParams?.destinationChainId ?? fromAppData?.chainId
  const tokenAddress = bridgingParams?.outputTokenAddress || fromAppData?.tokenAddress

  return chainId === undefined || !tokenAddress ? undefined : { chainId, tokenAddress }
}

function getSettledRecipient(recipient: string | undefined): string | undefined {
  const address = recipient?.trim()

  return address && !areAddressesEqual(address, ZERO_ADDRESS) ? address : undefined
}
