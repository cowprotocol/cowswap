import { getAddressKey } from '@cowprotocol/cow-sdk'
import type { CrossChainOrder } from '@cowprotocol/sdk-bridging'

import { useBridgeDestinationToken } from './useBridgeDestinationToken'

import { useTokenList } from '../../../hooks/useTokenList'

import type { TokenInfo } from '@uniswap/token-lists'

export interface CrossChainTokens<T = TokenInfo | undefined> {
  sourceToken: T
  intermediateToken: T
  destinationToken: T
}

export function useCrossChainTokens(crossChainOrder: CrossChainOrder): CrossChainTokens {
  const {
    bridgingParams: { sourceChainId, destinationChainId, inputTokenAddress, outputTokenAddress },
    order,
    provider,
  } = crossChainOrder
  const { data: sourceTokens } = useTokenList(sourceChainId)

  const { destinationToken } = useBridgeDestinationToken(provider, destinationChainId, outputTokenAddress)

  const sourceToken = sourceTokens && sourceTokens[getAddressKey(inputTokenAddress)]
  const intermediateToken = sourceTokens && sourceTokens[getAddressKey(order.buyToken)]

  return { sourceToken, intermediateToken, destinationToken }
}
