import type { SupportedChainId } from '@cowprotocol/cow-sdk'

import { orderBookApi } from '@/shared/api'

/** Block of the last trade of an order */
export async function getLastTradeBlock(chainId: SupportedChainId, orderUid: string): Promise<bigint> {
  const trades = await orderBookApi.getTrades({ orderUid }, { chainId })

  if (!trades.length) throw new Error(`No trades of order ${orderUid}`)

  return BigInt(Math.max(...trades.map(({ blockNumber }) => blockNumber)))
}
