import { isTruthy } from '@cowprotocol/common-utils'
import {
  CowEnv,
  EnrichedOrder,
  ETH_ADDRESS,
  isSolanaChain,
  Order,
  SupportedChainId as ChainId,
} from '@cowprotocol/cow-sdk'

import { orderBookApi } from 'cowSdk'

const MAX_UIDS_PER_REQUEST = 128

type OrdersByUidsResponse = Array<{ order: Order } | { error: { uid: string; description: string } }>

/**
 * Orders the order book doesn't return, or whose request fails, are left out.
 * Solana's order book has no batch endpoint, so it's queried per order.
 */
export async function getOrdersByUids(chainId: ChainId, uids: string[], env?: CowEnv): Promise<EnrichedOrder[]> {
  // `env: undefined` would switch the SDK to barn
  const context = { chainId, ...(env ? { env } : undefined) }

  if (isSolanaChain(chainId)) {
    const results = await Promise.allSettled(uids.map((uid) => orderBookApi.getOrder(uid, context)))

    return results.map((result) => (result.status === 'fulfilled' ? result.value : null)).filter(isTruthy)
  }

  // `getApiBaseUrls` is private; this resolves to `<base>/api/v1/orders/by_uids`
  const url = orderBookApi.getOrderLink('by_uids', context)
  const chunks: string[][] = []

  for (let i = 0; i < uids.length; i += MAX_UIDS_PER_REQUEST) {
    chunks.push(uids.slice(i, i + MAX_UIDS_PER_REQUEST))
  }

  const responses = await Promise.allSettled(
    chunks.map(async (chunk) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chunk),
      })

      if (!response.ok) {
        throw new Error(`orders/by_uids failed with ${response.status}`)
      }

      return (await response.json()) as OrdersByUidsResponse
    }),
  )

  return responses
    .flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
    .flatMap((item) => ('order' in item ? [transformOrder(item.order)] : []))
}

// Mirrors the transform the SDK's `getOrder` applies; the SDK doesn't export it
function transformOrder(order: Order): EnrichedOrder {
  const executedFeeAmount = order.executedFeeAmount ?? '0'
  const enrichedOrder = {
    ...order,
    feeAmount: order.feeAmount ?? '0',
    executedFeeAmount,
    executedSellAmountBeforeFees: order.executedSellAmountBeforeFees ?? order.executedSellAmount,
    totalFee: String(BigInt(executedFeeAmount || '0') + BigInt(order.executedFee || '0')),
  }
  const { ethflowData } = order

  if (!ethflowData) return enrichedOrder

  return {
    ...enrichedOrder,
    validTo: ethflowData.userValidTo,
    owner: order.onchainUser || order.owner,
    sellToken: ETH_ADDRESS,
  }
}
