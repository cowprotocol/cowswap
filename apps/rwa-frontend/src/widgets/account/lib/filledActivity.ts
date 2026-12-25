import type { EnrichedOrder } from '@cowprotocol/cow-sdk'

import { getOrderType } from './orderType'
import { findAssetToken, toTradeLeg } from './tradeLeg'

import type { Activity } from '../api/activity'
import type { RwaTokenSummary } from '@/entities/asset'

export type FilledOrderData = Omit<EnrichedOrder, 'settlementContract'>

export function mergeFilledActivity(
  loaded: Activity[],
  filled: Activity[],
  tokens: RwaTokenSummary[],
  now: number,
): Activity[] {
  const missing = filled.flatMap((item) => {
    const { assetToken, filledOrder, orderUid } = item

    if (!filledOrder || filledOrder.until <= now) return []
    if (!findAssetToken(tokens, assetToken.chainId, assetToken.address)) return []

    const trades = loaded.filter((trade) => trade.orderUid === orderUid)
    const assetAmount = subtractAmounts(
      filledOrder.assetAmount,
      trades.map((trade) => trade.assetAmount),
    )
    const counterAmount = subtractAmounts(
      filledOrder.counterAmount,
      trades.map((trade) => trade.counterAmount),
    )

    return assetAmount > 0n && counterAmount > 0n
      ? [{ ...item, assetAmount: assetAmount.toString(), counterAmount: counterAmount.toString() }]
      : []
  })

  return [...missing, ...loaded]
}

export function toFilledActivity(
  chainId: number,
  order: FilledOrderData,
  tokens: RwaTokenSummary[],
  now: number,
  until: number,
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
    id: `${order.uid}:filled`,
    kind: 'trade',
    orderType: getOrderType(order),
    twapPart: null,
    timestamp: Math.floor(now / 1000),
    txHash: null,
    orderUid: order.uid,
    filledOrder: { until, assetAmount: leg.assetAmount, counterAmount: leg.counterAmount },
  }
}

function subtractAmounts(total: string, amounts: string[]): bigint {
  return amounts.reduce((rest, amount) => rest - BigInt(amount), BigInt(total))
}
