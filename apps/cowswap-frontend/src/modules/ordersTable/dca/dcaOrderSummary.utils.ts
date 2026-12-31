import { Fraction } from '@cowprotocol/currency'

import { plural, t } from '@lingui/core/macro'
import BigNumber from 'bignumber.js'

import { getDefaultPriceProtectionKind } from 'modules/dca'
import type { TwapOrderItem } from 'modules/twap'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import type { OrderTableGroup } from '../state/ordersTable.types'

export interface DcaOrderSummary {
  filled: number
  skipped?: number
  open?: number
  scheduled?: number
  first?: number
  nextStart?: number
  end?: number
  partSellAmount: string
  sellSymbol: string
  buySymbol: string
  cadence: string
  priceLimit?: string
  priceProtectionKind: 'cap' | 'floor'
  avgFill?: string
  totalReceived?: string
  totalSold: string
  surplus?: string
}

export function getDcaOrderSummary(item: OrderTableGroup, order: TwapOrderItem, nowSeconds: number): DcaOrderSummary {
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
  const surplus = getSurplus(received, minimum, filled)
  return {
    surplus: surplus ? '+' + surplus.toFixed(2) + '%' : undefined,
    ...getDcaTiming(order, nowSeconds, filled),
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

export function getDcaTiming(order: TwapOrderItem, now: number, filled: number): Partial<DcaOrderSummary> {
  const { t0, t: interval, n } = order.order
  const first = t0 || Math.ceil(Date.parse(order.executedDate ?? order.safeTxParams?.executionDate ?? '') / 1000)
  if (!first || !interval || !n || order.status === 'WaitSigning') return {}
  const end = getTwapPartWindow(first, n - 1, order.order).validTo
  if (order.status === 'Cancelled') return { first }
  return getWindowCounts(order, first, end, now, filled)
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

function getSurplus(received: BigNumber, minimum: BigNumber, filled: number): BigNumber | undefined {
  if (!received.gt(0) || !filled) return undefined
  return BigNumber.maximum(received.minus(minimum.times(filled)), 0)
    .div(received)
    .times(100)
}

function getWindowCounts(
  order: TwapOrderItem,
  first: number,
  end: number,
  now: number,
  filled: number,
): Partial<DcaOrderSummary> {
  const { n, t: interval } = order.order
  const index = Math.max(0, Math.floor((now - first) / interval))
  const window = getTwapPartWindow(first, index, order.order)
  const elapsed = Math.min(n, index + Number(now > window.validTo))
  const scheduled = Math.max(0, n - Math.max(filled, elapsed, index + Number(now >= window.start)))
  const nextStart = scheduled ? first + (n - scheduled) * interval : undefined
  // Aggregate fills alone cannot tell whether the current window already filled after earlier skips.
  if (now >= window.start && now <= window.validTo && index < n && filled > 0 && filled <= index)
    return { first, end, nextStart, scheduled }
  const skipped = Math.max(0, elapsed - filled)
  return { first, end, nextStart, scheduled, skipped, open: Math.max(0, n - filled - skipped - scheduled) }
}
