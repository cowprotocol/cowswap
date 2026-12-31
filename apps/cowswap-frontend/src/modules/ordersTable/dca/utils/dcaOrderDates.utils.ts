import { getExplorerOrderLink } from '@cowprotocol/common-utils'
import type { UID } from '@cowprotocol/cow-sdk'

import { t, plural } from '@lingui/core/macro'

import type { TwapOrderItem } from 'modules/twap'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import type { DcaOpenPart } from '../dcaOrder.types'
import type { DcaOrderSummary } from './dcaOrderSummary.utils'

interface DcaOrderDates {
  next?: string
  nextDetail?: string
  current?: DcaOpenPart
}

export function getDcaOrderDates(
  order: TwapOrderItem,
  summary: DcaOrderSummary,
  now: number,
  history: boolean,
): DcaOrderDates {
  const { first, end, nextStart, partSellAmount, open } = summary
  if (order.status === 'WaitSigning') return { next: t`After Safe`, nextDetail: t`execution` }
  if (order.status === 'Cancelling') return { next: t`Cancelling`, nextDetail: t`Confirming…` }
  if (!first || !end) return {}
  if (history)
    return {
      next: utc(end, { month: 'short', day: 'numeric', year: 'numeric' }),
      nextDetail: durationLabel(order.order.n * order.order.t),
    }
  if (first > now) return { next: utc(first, { month: 'short', day: 'numeric' }), nextDetail: time(first) }
  if (open) {
    const index = Math.floor((now - first) / order.order.t)
    const until = time(getTwapPartWindow(first, index, order.order).validTo + 1)
    return {
      next: t`Open now`,
      nextDetail: t`Until ${until}`,
      current: {
        amount: partSellAmount,
        number: index + 1,
        until,
        explorerUrl: summary.currentOrderId
          ? getExplorerOrderLink(order.chainId, summary.currentOrderId as UID)
          : undefined,
      },
    }
  }
  if (!nextStart) return {}
  return upcoming(end, nextStart - now)
}
export function getEndLabel(end?: number): string | undefined {
  if (!end) return
  const month = utc(end, { month: 'short', year: 'numeric' })

  return t`Ends ${month}`
}

function durationLabel(seconds: number): string {
  if (seconds % 31536000 === 0) return plural(seconds / 31536000, { one: '1 year', other: '# years' })
  if (seconds % 86400 === 0) return plural(seconds / 86400, { one: '1 day', other: '# days' })
  return plural(Math.ceil(seconds / 60), { one: '1 minute', other: '# minutes' })
}

function time(seconds: number): string {
  return utc(seconds, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short' })
}

function upcoming(end: number, delta: number): DcaOrderDates {
  const duration =
    delta >= 86400
      ? Math.floor(delta / 86400) + 'd'
      : delta >= 3600
        ? Math.floor(delta / 3600) + 'h'
        : Math.ceil(delta / 60) + 'm'
  return { next: t`In ${duration}`, nextDetail: getEndLabel(end) }
}

function utc(seconds: number, options: Intl.DateTimeFormatOptions): string {
  return new Date(seconds * 1000).toLocaleString(undefined, { ...options, timeZone: 'UTC' })
}
