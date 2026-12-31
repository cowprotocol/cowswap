import { t } from '@lingui/core/macro'

import type { TwapOrderItem } from 'modules/twap'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import type { DcaOrderSummary } from './dcaOrderSummary.utils'

interface DcaDates {
  next?: string
  nextDetail?: string
  current?: { number: number; amount: string; until: string }
}

export function getDcaDates(order: TwapOrderItem, summary: DcaOrderSummary, now: number, history: boolean): DcaDates {
  const { first, end, nextStart, partSellAmount, open } = summary
  if (order.status === 'WaitSigning') return { next: t`After Safe`, nextDetail: t`execution` }
  if (order.status === 'Cancelling') return { next: t`Cancelling`, nextDetail: t`Confirming…` }
  if (!first || !end) return {}
  if (history) return { next: utc(end, { month: 'short', day: 'numeric', year: 'numeric' }) }
  if (first > now) return { next: utc(first, { month: 'short', day: 'numeric' }), nextDetail: time(first) }
  if (open) {
    const index = Math.floor((now - first) / order.order.t)
    const until = time(getTwapPartWindow(first, index, order.order).validTo + 1)
    return {
      next: t`Open now`,
      nextDetail: t`Until ${until}`,
      current: { amount: partSellAmount, number: index + 1, until },
    }
  }
  if (!nextStart) return {}
  return upcoming(end, nextStart - now)
}
function time(seconds: number): string {
  return utc(seconds, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short' })
}

function upcoming(end: number, delta: number): DcaDates {
  const month = utc(end, { month: 'short', year: 'numeric' })

  const duration =
    delta >= 86400
      ? Math.floor(delta / 86400) + 'd'
      : delta >= 3600
        ? Math.floor(delta / 3600) + 'h'
        : Math.ceil(delta / 60) + 'm'
  return { next: t`In ${duration}`, nextDetail: t`Ends ${month}` }
}

function utc(seconds: number, options: Intl.DateTimeFormatOptions): string {
  return new Date(seconds * 1000).toLocaleString(undefined, { ...options, timeZone: 'UTC' })
}
