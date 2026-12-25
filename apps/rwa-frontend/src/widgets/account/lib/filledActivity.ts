import { areAddressesEqual, type EnrichedOrder } from '@cowprotocol/cow-sdk'

import { getOrderType } from './orderType'
import { toTradeLeg } from './tradeLeg'

import type { Activity } from '../api/activity'
import type { RwaTokenSummary } from '@/entities/asset'
import type { TokenMetadata } from '@/shared/api'

export type FilledOrderData = Omit<EnrichedOrder, 'settlementContract'>

export interface FilledTrade {
  chainId: number
  order: FilledOrderData
  /** Metadata of the traded tokens */
  tradedTokens: TokenMetadata[]
  /** ms */
  filledAt: number
  /** ms */
  until: number
}

export function mergeFilledActivity(
  loaded: Activity[],
  filled: FilledTrade[],
  tokens: RwaTokenSummary[],
  now: number,
): Activity[] {
  const missing = filled.flatMap((filledTrade) => {
    const item = filledTrade.until > now ? toFilledActivity(filledTrade, tokens) : null

    if (!item) return []

    const trades = loaded.filter((trade) => trade.orderUid === item.orderUid)
    const assetAmount = subtractAmounts(
      item.assetAmount,
      trades.map((trade) => trade.assetAmount),
    )
    const counterAmount = subtractAmounts(
      item.counterAmount,
      trades.map((trade) => trade.counterAmount),
    )

    return assetAmount > 0n && counterAmount > 0n
      ? [{ ...item, assetAmount: assetAmount.toString(), counterAmount: counterAmount.toString() }]
      : []
  })

  return [...missing, ...loaded]
}

export function toFilledActivity(
  { chainId, order, tradedTokens, filledAt }: FilledTrade,
  tokens: RwaTokenSummary[],
): Activity | null {
  const leg = toTradeLeg(chainId, tokens, {
    sellToken: order.sellToken,
    sellAmount: order.executedSellAmount,
    buyToken: order.buyToken,
    buyAmount: order.executedBuyAmount,
  })

  if (!leg) return null

  return {
    ...leg,
    counterToken: tradedTokens.find(({ address }) => areAddressesEqual(address, leg.counterTokenAddress)) ?? null,
    id: `${order.uid}:filled`,
    kind: 'trade',
    orderType: getOrderType(order),
    twapPart: null,
    timestamp: Math.floor(filledAt / 1000),
    txHash: null,
    orderUid: order.uid,
  }
}

function subtractAmounts(total: string, amounts: string[]): bigint {
  return amounts.reduce((rest, amount) => rest - BigInt(amount), BigInt(total))
}
