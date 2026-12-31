import type { TwapOrderItem } from 'modules/twap'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import type { DcaOrderSummary } from './dcaOrderSummary.utils'

export interface DcaTimingPart {
  id?: string
  status: string
  expirationTime: Date
  fulfillmentTime?: string
  composableCowInfo?: { isVirtualPart?: boolean }
}

export function getDcaOrderStart(order: TwapOrderItem): number {
  return order.order.t0 || Math.ceil(Date.parse(order.executedDate ?? order.safeTxParams?.executionDate ?? '') / 1000)
}

export function getDcaTiming(
  order: TwapOrderItem,
  now: number,
  filled: number,
  parts: DcaTimingPart[] = [],
): Partial<DcaOrderSummary> {
  const { t: interval, n } = order.order
  const first = getDcaOrderStart(order)
  if (!first || !interval || !n || order.status === 'WaitSigning') return {}
  const end = getTwapPartWindow(first, n - 1, order.order).validTo
  if (order.status === 'Cancelled') return { first }
  const timing = getWindowCounts(order, first, end, now, filled, parts)
  if (filled === n) {
    const last = parts.find((part) => part.expirationTime.getTime() === end * 1000)
    if (last?.fulfillmentTime) timing.end = Date.parse(last.fulfillmentTime) / 1000
  }
  return timing
}

function getCurrentCounts(
  timing: Partial<DcaOrderSummary>,
  current: DcaTimingPart | undefined,
  unfilled: number,
): Partial<DcaOrderSummary> {
  if (current && ['fulfilled', 'expired', 'cancelled'].includes(current.status))
    return { ...timing, skipped: unfilled + 1, open: 0 }
  if (!current) return { ...timing, nextStart: undefined }
  return {
    ...timing,
    skipped: unfilled,
    open: 1,
    currentOrderId: current.composableCowInfo?.isVirtualPart ? undefined : current.id,
  }
}

function getWindowCounts(
  order: TwapOrderItem,
  first: number,
  end: number,
  now: number,
  filled: number,
  parts: DcaTimingPart[],
): Partial<DcaOrderSummary> {
  const { n, t: interval } = order.order
  const index = Math.max(0, Math.floor((now - first) / interval))
  const window = getTwapPartWindow(first, index, order.order)
  const elapsed = Math.min(n, index + Number(now > window.validTo))
  const scheduled = Math.max(0, n - Math.max(filled, elapsed, index + Number(now >= window.start)))
  const nextStart = scheduled ? first + (n - scheduled) * interval : undefined
  const timing = { first, end, scheduled, nextStart }
  if (index >= n || now < first || now > window.validTo || filled > index)
    return { ...timing, skipped: Math.max(0, elapsed - filled), open: 0 }
  const current = parts.find((part) => part.expirationTime.getTime() === window.validTo * 1000)
  if (!current && !filled) return { ...timing, skipped: index, open: 1 }
  return getCurrentCounts(timing, current, index - filled)
}
