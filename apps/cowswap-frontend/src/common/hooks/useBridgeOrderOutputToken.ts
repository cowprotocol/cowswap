import { useMemo } from 'react'

import { TokenWithLogo } from '@cowprotocol/common-const'
import { safeShortenAddress } from '@cowprotocol/common-utils'
import { areAddressesEqual, getAddressKey } from '@cowprotocol/cow-sdk'
import type { CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { useTokensByAddressMapForChain } from '@cowprotocol/tokens'
import type { Nullish } from '@cowprotocol/types'

import { useBridgeSupportedTokens } from 'entities/bridgeProvider'

import type { Order } from 'legacy/state/orders/actions'

/**
 * Derives a bridge output token considering swap order source (localStorage or API)
 */
export function useBridgeOrderOutputToken(
  order: Order | undefined,
  crossChainOrder: Nullish<CrossChainOrder>,
): TokenWithLogo | undefined {
  const localOrderOutputToken = order?.outputToken
  /**
   * When order was added to the store while posting order, its outputToken will be a token from destination chain
   * But when we clear localStorage, the order.outputToken will actually be an intermediate token
   * So, when order is not from localStorage cache we should take token from crossChainOrder
   */
  const isLocalOrderCached = !!order && order.inputToken.chainId !== order.outputToken.chainId

  const outputTokenAddress = crossChainOrder?.bridgingParams.outputTokenAddress
  const destinationChainId = isLocalOrderCached
    ? order.outputToken.chainId
    : crossChainOrder?.bridgingParams.destinationChainId

  const { data } = useBridgeSupportedTokens(
    isLocalOrderCached || !destinationChainId ? undefined : { buyChainId: destinationChainId },
  )
  const listTokens = useTokensByAddressMapForChain(isLocalOrderCached ? undefined : destinationChainId)

  return useMemo(() => {
    if (isLocalOrderCached) return localOrderOutputToken as TokenWithLogo

    if (!outputTokenAddress || !destinationChainId) {
      // Fallback to localOrderOutputToken when crossChainOrder data is still loading
      // This prevents swapAndBridgeOverview from being undefined in fresh sessions
      return localOrderOutputToken as TokenWithLogo
    }

    const providerToken = data?.tokens?.find((token) => areAddressesEqual(token.address, outputTokenAddress))

    return (
      providerToken ??
      listTokens[getAddressKey(outputTokenAddress)] ??
      getUnknownToken(destinationChainId, outputTokenAddress)
    )
  }, [isLocalOrderCached, localOrderOutputToken, data, listTokens, outputTokenAddress, destinationChainId])
}

/**
 * A destination token neither the bridge providers nor the token lists know. Its decimals are unknown, so its
 * amounts are shown in atoms.
 */
function getUnknownToken(chainId: number, address: string): TokenWithLogo {
  return TokenWithLogo.fromToken({ chainId, address, decimals: 0, symbol: safeShortenAddress(address), name: address })
}
