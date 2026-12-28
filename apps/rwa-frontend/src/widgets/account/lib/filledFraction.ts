import { type EnrichedOrder, OrderKind } from '@cowprotocol/cow-sdk'

type FilledAmounts = Pick<
  EnrichedOrder,
  'kind' | 'sellAmount' | 'buyAmount' | 'executedSellAmountBeforeFees' | 'executedBuyAmount'
>

export function getFilledFraction(order: FilledAmounts): number {
  const [executed, total] =
    order.kind === OrderKind.SELL
      ? [order.executedSellAmountBeforeFees, order.sellAmount]
      : [order.executedBuyAmount, order.buyAmount]

  return toFraction(BigInt(executed), BigInt(total))
}

export function toFraction(executed: bigint, total: bigint): number {
  if (total === 0n) return 0

  // Basis points keep the bigint division exact enough for a percentage
  return Number((executed * 10_000n) / total) / 10_000
}
