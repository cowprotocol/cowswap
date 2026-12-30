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
  interval: number
  /**
   * Trade counts for the “For” options, shortest term first. Each term lasts `count * interval` milliseconds.
   */
  tradePresets: number[]
}

export const DCA_CADENCES: Record<DcaCadenceKey, DcaCadence> = {
  every1day: { interval: ms`1d`, tradePresets: [7, 14, 30] },
  every1week: { interval: ms`1w`, tradePresets: [4, 13, 26] },
  every2weeks: { interval: ms`2w`, tradePresets: [2, 6, 13] },
  every30days: { interval: ms`30d`, tradePresets: [3, 6, 12] },
}

export interface DcaSchedule {
  orderFields: Pick<TWAPOrder, 'sellAmount' | 'numOfParts' | 'timeInterval' | 'startTime' | 'span'>
  startsNextBatch: boolean
  firstWindowStart: number
  lastWindowStart: number
  validTo: number
}

export type DcaScheduleError =
  | 'tradeCount'
  | 'intervalMs'
  | 'startTime'
  | 'validTo'
  | 'sellPerTrade'
  | 'totalSellAmount'

export interface DcaScheduleInput {
  sellPerTrade: CurrencyAmount<Token>
  tradeCount: number
  intervalMs: number
  /** Only scheduled starts are fixed before approval. */
  start: { kind: 'now' | 'nextBatch' | 'scheduled'; timestampSeconds: number }
}

export function buildDcaSchedule({
  sellPerTrade,
  tradeCount,
  intervalMs,
  start,
}: DcaScheduleInput): DcaSchedule | { error: DcaScheduleError } {
  const intervalSeconds = intervalMs / 1000
  if (!isValidTwapPartCount(tradeCount)) return { error: 'tradeCount' }
  if (!isValidIntervalSeconds(intervalSeconds)) return { error: 'intervalMs' }

  const firstWindowStart = start.timestampSeconds
  const startsNow = start.kind !== 'scheduled'
  const isValidStartTime = isValidIntegerFactory(startsNow ? 0 : 1, MAX_UINT32 - 1)
  if (!isValidStartTime(firstWindowStart)) return { error: 'startTime' }

  const timing = { t: intervalSeconds, span: 0 }
  const { start: lastWindowStart, validTo } = getTwapPartWindow(firstWindowStart, tradeCount - 1, timing)
  if (validTo > MAX_UINT32) return { error: 'validTo' }

  const unitsPerTrade = sellPerTrade.quotient
  if (unitsPerTrade <= 0n || !sellPerTrade.equalTo(unitsPerTrade)) return { error: 'sellPerTrade' }
  const sellAmount = getTwapTotalAmount(sellPerTrade, tradeCount)
  if (!sellAmount) return { error: 'totalSellAmount' }

  return {
    orderFields: {
      sellAmount,
      numOfParts: tradeCount,
      timeInterval: timing.t,
      startTime: startsNow ? 0 : firstWindowStart,
      span: timing.span,
    },
    startsNextBatch: start.kind === 'nextBatch',
    firstWindowStart,
    lastWindowStart,
    validTo,
  }
}

export function getDcaTradeCount(
  draft: Pick<DcaDraft, 'cadence' | 'term' | 'customUnits'>,
  deadlineMinutes?: number,
): number {
  const { interval, tradePresets } = DCA_CADENCES[draft.cadence]
  if (deadlineMinutes !== undefined) return (deadlineMinutes * ms`1m`) / interval
  if (draft.term === 'custom') return Number(draft.customUnits) / (draft.cadence === 'every2weeks' ? 2 : 1)
  return draft.term ?? tradePresets[draft.cadence === 'every1day' ? 2 : 0]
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
