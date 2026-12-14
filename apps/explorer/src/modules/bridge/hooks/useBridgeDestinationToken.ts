import {
  ALL_SUPPORTED_CHAINS_MAP,
  areAddressesEqual,
  getAddressKey,
  SupportedChainId,
  WRAPPED_NATIVE_CURRENCIES,
} from '@cowprotocol/cow-sdk'
import type { CrossChainOrder } from '@cowprotocol/sdk-bridging'

import { useBridgeProviderBuyTokens } from './useBridgeProviderBuyTokens'

import type { TokenInfo } from '@uniswap/token-lists'

interface BridgeDestinationToken {
  destinationToken: TokenInfo | undefined
  isLoading: boolean
}

export function useBridgeDestinationToken(
  provider: CrossChainOrder['provider'] | undefined,
  destinationChainId: number,
  tokenAddress: string | undefined,
): BridgeDestinationToken {
  const { data: destinationChainTokens, isLoading } = useBridgeProviderBuyTokens(provider, destinationChainId)

  const destinationToken =
    destinationChainTokens && tokenAddress
      ? resolveDestinationToken(destinationChainId, destinationChainTokens, tokenAddress)
      : undefined

  return { destinationToken, isLoading }
}

function resolveDestinationToken(
  destinationChainId: number,
  destinationChainTokens: Record<string, TokenInfo>,
  outputTokenAddress: string,
): TokenInfo | undefined {
  const address = getAddressKey(outputTokenAddress)
  const token = destinationChainTokens[address]
  const wrapped = WRAPPED_NATIVE_CURRENCIES[destinationChainId as SupportedChainId]

  // Bungee has problems with WETH/ETH
  // So we need to map them
  if (!token && wrapped && areAddressesEqual(wrapped.address, address)) {
    return ALL_SUPPORTED_CHAINS_MAP[destinationChainId as SupportedChainId].nativeCurrency as TokenInfo
  }

  return token
}
