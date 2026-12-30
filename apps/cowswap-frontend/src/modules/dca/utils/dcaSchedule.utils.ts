import type { MessageDescriptor } from '@lingui/core'
import { maxUint32 } from 'viem'

import { isValidIntegerFactory } from '@cowprotocol/common-utils'
import { CurrencyAmount, type Token } from '@cowprotocol/currency'
import { MAX_FREQUENCY } from '@cowprotocol/sdk-composable'

import { msg } from '@lingui/core/macro'
import ms from 'ms.macro'

import type { TWAPOrder } from 'modules/twap'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'
import { getTwapTotalAmount, isValidTwapPartCount } from 'common/utils/twapOrderAmounts'

import type { DcaDraft } from '../state/dcaDraft.atoms'

const MAX_UINT32 = Number(maxUint32)
const isValidIntervalSeconds = isValidIntegerFactory(1, Number(MAX_FREQUENCY))

export type DcaCadenceKey = 'every1day' | 'every1week' | 'every2weeks' | 'every30days'

export const DCA_START_FORMAT: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
}

export const CADENCE_SUMMARY: Record<DcaCadenceKey, MessageDescriptor> = {
  every1day: msg`every day`,
  every1week: msg`every week`,
  every2weeks: msg`every 2 weeks`,
  every30days: msg`every 30 days`,
}

/** A DCA “Every” option. The interval is the time in milliseconds between consecutive TWAP window starts. */
interface DcaCadence {
  intervalMs: number
  /**
   * Part counts for the “For” options, shortest term first. Each term lasts `count * intervalMs` milliseconds.
   */
  partPresets: number[]
}

export const DCA_CADENCES: Record<DcaCadenceKey, DcaCadence> = {
  every1day: { intervalMs: ms`1d`, partPresets: [7, 14, 30] },
  every1week: { intervalMs: ms`1w`, partPresets: [4, 13, 26] },
  every2weeks: { intervalMs: ms`2w`, partPresets: [2, 6, 13] },
  every30days: { intervalMs: ms`30d`, partPresets: [3, 6, 12] },
}

export interface DcaSchedule {
  orderFields: Pick<TWAPOrder, 'sellAmount' | 'numOfParts' | 'timeInterval' | 'startTime' | 'span'>
  startsNextBatch: boolean
  firstPartStartTime: number
  lastPartStartTime: number
  validTo: number
}

export type DcaScheduleError =
  | 'numOfParts'
  | 'intervalMs'
  | 'startTime'
  | 'validTo'
  | 'partSellAmount'
  | 'totalSellAmount'

export interface DcaScheduleInput {
  partSellAmount: CurrencyAmount<Token>
  numOfParts: number
  intervalMs: number
  /** Only scheduled starts are fixed before approval. */
  start: { kind: 'now' | 'nextBatch' | 'scheduled'; timestampSeconds: number }
}

export function buildDcaSchedule({
  partSellAmount,
  numOfParts,
  intervalMs,
  start,
}: DcaScheduleInput): DcaSchedule | { error: DcaScheduleError } {
  const intervalSeconds = intervalMs / 1000
  if (!isValidTwapPartCount(numOfParts)) return { error: 'numOfParts' }
  if (!isValidIntervalSeconds(intervalSeconds)) return { error: 'intervalMs' }

  const firstPartStartTime = start.timestampSeconds
  const startsNow = start.kind !== 'scheduled'
  const isValidStartTime = isValidIntegerFactory(startsNow ? 0 : 1, MAX_UINT32 - 1)
  if (!isValidStartTime(firstPartStartTime)) return { error: 'startTime' }

  const timing = { t: intervalSeconds, span: 0 }
  const { start: lastPartStartTime, validTo } = getTwapPartWindow(firstPartStartTime, numOfParts - 1, timing)
  if (validTo > MAX_UINT32) return { error: 'validTo' }

  const unitsPerPart = partSellAmount.quotient
  if (unitsPerPart <= 0n || !partSellAmount.equalTo(unitsPerPart)) return { error: 'partSellAmount' }
  const sellAmount = getTwapTotalAmount(partSellAmount, numOfParts)
  if (!sellAmount) return { error: 'totalSellAmount' }

  return {
    orderFields: {
      sellAmount,
      numOfParts,
      timeInterval: timing.t,
      startTime: startsNow ? 0 : firstPartStartTime,
      span: timing.span,
    },
    startsNextBatch: start.kind === 'nextBatch',
    firstPartStartTime,
    lastPartStartTime,
    validTo,
  }
}

export function getDcaNumberOfParts(
  draft: Pick<DcaDraft, 'cadence' | 'term' | 'customUnits'>,
  deadlineMinutes?: number,
): number {
  const { intervalMs, partPresets } = DCA_CADENCES[draft.cadence]
  if (deadlineMinutes !== undefined) return (deadlineMinutes * ms`1m`) / intervalMs
  if (draft.term === 'custom') return Number(draft.customUnits) / (draft.cadence === 'every2weeks' ? 2 : 1)
  return draft.term ?? partPresets[draft.cadence === 'every1day' ? 2 : 0]
}

export function getWeeklyAlternative(
  cadence: DcaCadenceKey,
  schedule?: DcaSchedule,
): { weeks: number; amount: string; budget: string; symbol: string | undefined } | undefined {
  if (!schedule || cadence !== 'every1day') return undefined
  const { sellAmount, numOfParts } = schedule.orderFields
  const weeks = Math.max(2, Math.round(numOfParts / 7))
  const weekly = CurrencyAmount.fromRawAmount(sellAmount.currency, sellAmount.quotient / BigInt(weeks))
  if (!weekly.greaterThan(0n)) return undefined
  return { weeks, amount: weekly.toExact(), budget: weekly.multiply(weeks).toExact(), symbol: weekly.currency.symbol }
}
