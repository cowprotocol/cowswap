import { isSupportedChainId } from '@cowprotocol/common-utils'
import {
  ALL_SUPPORTED_CHAINS_MAP,
  areAddressesEqual,
  getAddressKey,
  SupportedChainId,
  WRAPPED_NATIVE_CURRENCIES,
} from '@cowprotocol/cow-sdk'
import type { CrossChainOrder } from '@cowprotocol/sdk-bridging'

import { useBridgeProviderBuyTokens } from './useBridgeProviderBuyTokens'

import { useTokenList } from '../../../hooks/useTokenList'

import type { TokenInfo } from '@uniswap/token-lists'

interface BridgeDestinationToken {
  destinationToken: TokenInfo | undefined
  isLoading: boolean
}

const NO_TOKENS: Record<string, TokenInfo> = {}

export function useBridgeDestinationToken(
  provider: CrossChainOrder['provider'] | undefined,
  destinationChainId: number,
  tokenAddress: string | undefined,
): BridgeDestinationToken {
  const { data: providerTokens, isLoading: isProviderLoading } = useBridgeProviderBuyTokens(
    provider,
    destinationChainId,
  )
  const { data: listTokens, isLoading: isListLoading } = useTokenList(
    isSupportedChainId(destinationChainId) ? destinationChainId : undefined,
  )
  const isLoading = isProviderLoading || isListLoading

  const destinationToken = tokenAddress
    ? (resolveDestinationToken(destinationChainId, providerTokens ?? NO_TOKENS, tokenAddress) ??
      listTokens[getAddressKey(tokenAddress)] ??
      (isLoading ? undefined : getUnknownToken(destinationChainId, tokenAddress)))
    : undefined

  return { destinationToken, isLoading }
}

/**
 * A destination token neither the bridge provider nor the token lists know. Its decimals are unknown, so its
 * amounts are shown in atoms, and its name falls back to the address.
 */
function getUnknownToken(chainId: number, address: string): TokenInfo {
  return { chainId, address, decimals: 0, symbol: '', name: '' }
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
