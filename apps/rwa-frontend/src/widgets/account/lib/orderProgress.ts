import { OrderStatus } from '@cowprotocol/cow-sdk'

import { toMinutesLeft, type TwapProgress } from './twapProgress'

import type { OpenOrder } from '../api/openOrders'

import { formatDuration, formatWithMinimum } from '@/shared/lib/format'

const SECONDS_PER_MINUTE = 60

const percentFormatter = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 })

/** `Expires in 28 min`, or `25% filled · 6h left` once partly filled. `now` in unix seconds */
export function formatOrderProgress(
  { filledFraction, validTo }: Pick<OpenOrder, 'filledFraction' | 'validTo'>,
  now: number,
): string {
  const filled = filledFraction > 0 ? `${formatWithMinimum(filledFraction, percentFormatter)} filled` : null

  if (validTo <= now) {
    return filled ? `${filled} · Expired` : 'Expired'
  }

  const timeLeft = formatDuration(toMinutesLeft(validTo - now))

  return filled ? `${filled} · ${timeLeft} left` : `Expires in ${timeLeft}`
}

/**
 * `Part 2/4 in 10 min` until a scheduled part starts, `Part 2/4 · Creating…` until it is posted, then
 * `Part 2/4 · 10 min left` until it expires. The last minute is in seconds
 */
export function formatTwapProgress({ status, part, partsCount, secondsLeft }: TwapProgress): string {
  const label = `Part ${part}/${partsCount}`

  if (status === 'finished') return `${label} · Finished`
  if (status === 'scheduled' && secondsLeft === 0) return `${label} · Creating…`

  const timeLeft =
    secondsLeft < SECONDS_PER_MINUTE
      ? `${secondsLeft} sec`
      : formatDuration(Math.floor(secondsLeft / SECONDS_PER_MINUTE))

  return status === 'open' ? `${label} · ${timeLeft} left` : `${label} in ${timeLeft}`
}

/** `now` in unix seconds */
export function getOrderStatusLabel(
  { status, validTo, isCancelling }: Pick<OpenOrder, 'status' | 'validTo' | 'isCancelling'>,
  twapProgress: TwapProgress | null,
  now: number,
): string {
  if (isCancelling) return 'Cancelling…'
  if (status === OrderStatus.PRESIGNATURE_PENDING) return 'Awaiting signature'
  if (twapProgress) return twapProgress.status === 'scheduled' ? 'Scheduled' : 'Open'

  return validTo <= now ? 'Expired' : 'Open'
}
