import type { SupportedChainId } from '@cowprotocol/cow-sdk'

import { orderBookApi } from '@/shared/api'

/** Block of the last trade of an order, fails until the trades of `executedBuyAmount` are listed */
export async function getLastTradeBlock(
  chainId: SupportedChainId,
  orderUid: string,
  executedBuyAmount: string,
): Promise<bigint> {
  const trades = await orderBookApi.getTrades({ orderUid }, { chainId })

  const listedAmount = trades.reduce((sum, { buyAmount }) => sum + BigInt(buyAmount), 0n)

  if (!trades.length || listedAmount < BigInt(executedBuyAmount)) throw new Error(`Missing trades of order ${orderUid}`)

  return BigInt(Math.max(...trades.map(({ blockNumber }) => blockNumber)))
}
