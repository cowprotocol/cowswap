import { maxUint32 } from 'viem'

import { isValidIntegerFactory } from '@cowprotocol/common-utils'
import { safeFromRawAmount, type CurrencyAmount, type Token } from '@cowprotocol/currency'
import { MAX_FREQUENCY } from '@cowprotocol/sdk-composable'

import ms from 'ms.macro'

import { getTwapPartWindow } from './getTwapPartStartTime.utils'

import type { TWAPOrder } from '../types'

const MAX_UINT32 = Number(maxUint32)
const isValidTradeCount = isValidIntegerFactory(2, MAX_UINT32)
const isValidIntervalSeconds = isValidIntegerFactory(1, Number(MAX_FREQUENCY))

export type DcaCadenceKey = 'every1day' | 'every1week' | 'every2weeks' | 'every30days'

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
  every1week: { interval: ms`1w`, tradePresets: [4, 12, 24] },
  every2weeks: { interval: ms`2w`, tradePresets: [4, 6, 12] },
  every30days: { interval: ms`30d`, tradePresets: [3, 6, 12] },
}

export interface DcaSchedule {
  orderFields: Pick<TWAPOrder, 'sellAmount' | 'numOfParts' | 'timeInterval' | 'startTime' | 'span'>
  firstWindowStart: number
  lastWindowStart: number
  validTo: number
}

export interface DcaScheduleInput {
  sellPerTrade: CurrencyAmount<Token>
  tradeCount: number
  intervalMs: number
  /** For Now, use the reference block timestamp for the preview. The signed start remains zero. */
  start: { kind: 'now' | 'scheduled'; timestampSeconds: number }
}

type DcaScheduleError = 'tradeCount' | 'intervalMs' | 'startTime' | 'validTo' | 'sellPerTrade' | 'totalSellAmount'

export function buildDcaSchedule({
  sellPerTrade,
  tradeCount,
  intervalMs,
  start,
}: DcaScheduleInput): DcaSchedule | { error: DcaScheduleError } {
  const intervalSeconds = intervalMs / 1000
  if (!isValidTradeCount(tradeCount)) return { error: 'tradeCount' }
  if (!isValidIntervalSeconds(intervalSeconds)) return { error: 'intervalMs' }

  const firstWindowStart = start.timestampSeconds
  const startsNow = start.kind === 'now'
  const isValidStartTime = isValidIntegerFactory(startsNow ? 0 : 1, MAX_UINT32 - 1)
  if (!isValidStartTime(firstWindowStart)) return { error: 'startTime' }

  const timing = { t: intervalSeconds, span: 0 }
  const { start: lastWindowStart, validTo } = getTwapPartWindow(firstWindowStart, tradeCount - 1, timing)
  if (validTo > MAX_UINT32) return { error: 'validTo' }

  const unitsPerTrade = sellPerTrade.quotient
  if (unitsPerTrade <= 0n || !sellPerTrade.equalTo(unitsPerTrade)) return { error: 'sellPerTrade' }
  const sellAmount = safeFromRawAmount(sellPerTrade.currency, unitsPerTrade * BigInt(tradeCount))
  if (!sellAmount) return { error: 'totalSellAmount' }

  return {
    orderFields: {
      sellAmount,
      numOfParts: tradeCount,
      timeInterval: timing.t,
      startTime: startsNow ? 0 : firstWindowStart,
      span: timing.span,
    },
    firstWindowStart,
    lastWindowStart,
    validTo,
  }
}
