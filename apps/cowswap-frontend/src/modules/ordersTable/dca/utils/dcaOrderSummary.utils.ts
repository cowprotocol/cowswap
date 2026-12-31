import { Fraction } from '@cowprotocol/currency'

import { plural, t } from '@lingui/core/macro'
import BigNumber from 'bignumber.js'

import { getDefaultPriceProtectionKind, type DcaPriceProtectionKind } from 'modules/dca'
import type { TwapOrderItem } from 'modules/twap'

import { getDcaTiming, type DcaTimingPart } from './dcaOrderTiming.utils'

import type { OrderTableGroup } from '../../state/ordersTable.types'
import type { DcaPartCounts } from '../dcaOrder.types'

export interface DcaOrderSummary extends DcaPartCounts {
  first?: number
  nextStart?: number
  end?: number
  partSellAmount: string
  sellSymbol: string
  buySymbol: string
  cadence: string
  priceLimit?: string
  priceProtectionKind: DcaPriceProtectionKind
  avgFill?: string
  totalReceived?: string
  totalSold: string
  surplus?: string
  surplusAmount?: string
  surplusUsd?: string
  currentOrderId?: string
}

export function getDcaOrderSummary(
  item: OrderTableGroup,
  order: TwapOrderItem,
  nowSeconds: number,
  parts: DcaTimingPart[] = item.children,
): DcaOrderSummary {
  const { inputToken, outputToken } = item.parent
  const sellSymbol = inputToken.symbol ?? inputToken.address
  const buySymbol = outputToken.symbol ?? outputToken.address
  const { partSellAmount, minPartLimit, n, t: interval } = order.order
  const { executedSellAmount, executedBuyAmount } = order.executionInfo.info
  const part = new BigNumber(partSellAmount).shiftedBy(-inputToken.decimals)
  const minimum = new BigNumber(minPartLimit).shiftedBy(-outputToken.decimals)
  const received = new BigNumber(executedBuyAmount).shiftedBy(-outputToken.decimals)
  const sold = new BigNumber(executedSellAmount).shiftedBy(-inputToken.decimals)
  const ratio = part.gt(0)
    ? new Fraction(
        BigInt(minPartLimit) * 10n ** BigInt(inputToken.decimals),
        BigInt(partSellAmount) * 10n ** BigInt(outputToken.decimals),
      )
    : undefined
  const priceProtectionKind = getDefaultPriceProtectionKind(inputToken, outputToken, ratio)
  const cap = priceProtectionKind === 'cap'
  const unit = cap ? sellSymbol + '/' + buySymbol : buySymbol + '/' + sellSymbol
  const filled = part.gt(0) ? Math.min(n, sold.dividedToIntegerBy(part).toNumber()) : 0
  return {
    ...getSurplus(received, minimum, filled),
    ...getDcaTiming(order, nowSeconds, filled, parts),
    filled,
    priceProtectionKind,
    sellSymbol,
    buySymbol,
    partSellAmount: part.precision(8).toFormat(),
    cadence: cadence(interval),
    priceLimit: formatPrice(part, minimum, cap),
    totalSold: sold.precision(8).toFormat() + ' ' + sellSymbol,
    totalReceived: received.gt(0) ? received.precision(6).toFormat() + ' ' + buySymbol : undefined,
    avgFill: received.gt(0) ? formatPrice(sold, received, cap, unit) : undefined,
  }
}

function cadence(seconds: number): string {
  if (seconds === 86400) return t`Every day`
  if (seconds === 604800) return t`Every week`
  if (seconds === 1209600) return t`Every 2 weeks`
  if (seconds % 86400 === 0) return plural(seconds / 86400, { one: 'Every day', other: 'Every # days' })
  if (seconds % 3600 === 0) return plural(seconds / 3600, { one: 'Every hour', other: 'Every # hours' })
  if (seconds % 60 === 0) return plural(seconds / 60, { one: 'Every minute', other: 'Every # minutes' })
  return plural(seconds, { one: 'Every second', other: 'Every # seconds' })
}

function formatPrice(sold: BigNumber, received: BigNumber, cap: boolean, unit?: string): string | undefined {
  if (!received.gt(0) || !sold.gt(0)) return undefined
  return (cap ? sold.div(received) : received.div(sold)).precision(6).toFormat() + (unit ? ' ' + unit : '')
}

function getSurplus(received: BigNumber, minimum: BigNumber, filled: number): Partial<DcaOrderSummary> {
  const surplus = received.gt(0) && filled ? BigNumber.maximum(received.minus(minimum.times(filled)), 0) : undefined
  return {
    surplusAmount: surplus?.toFixed(),
    surplus: surplus ? '+' + surplus.div(received).times(100).toFixed(2) + '%' : undefined,
  }
}
