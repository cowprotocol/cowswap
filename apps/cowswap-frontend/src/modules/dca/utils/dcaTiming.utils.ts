import { maxUint32 } from 'viem'

import type { CurrencyAmount, Token } from '@cowprotocol/currency'

import {
  buildDcaSchedule,
  DCA_CADENCES,
  getDcaNumberOfParts,
  type DcaScheduleInput,
  type DcaScheduleResult,
  DcaSchedule,
} from './dcaSchedule.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'

export interface DcaTiming {
  intervalMs: number
  partPresets: number[]
  numOfParts: number
  widgetDeadlineMinutes: number | undefined
  schedule: DcaScheduleResult | undefined
  isStartTooEarly: boolean
  batchStart?: number
}

type BatchSchedule = { nextBatch: number; intervalSeconds: number }

export function getDcaTiming(
  draft: Omit<DcaDraft, 'limit'>,
  partSellAmount: CurrencyAmount<Token> | undefined,
  nowSeconds: number,
  widgetDeadlineMinutes: number | undefined,
  batch?: BatchSchedule,
  numOfParts = getDcaNumberOfParts(draft, widgetDeadlineMinutes),
): DcaTiming {
  const { intervalMs, partPresets } = DCA_CADENCES[draft.cadence]
  const start = getPreviewStart(widgetDeadlineMinutes === undefined ? draft.startDateInput : '', nowSeconds, batch)
  const isStartTooEarly =
    start.kind === 'scheduled' &&
    (start.timestampSeconds <= nowSeconds || (!!batch && start.timestampSeconds < batch.nextBatch))
  const schedule = partSellAmount
    ? buildDcaSchedule({
        partSellAmount,
        numOfParts,
        intervalMs,
        start,
      })
    : undefined
  return {
    intervalMs,
    partPresets,
    numOfParts,
    widgetDeadlineMinutes,
    schedule,
    isStartTooEarly,
    batchStart: batch && !isStartTooEarly ? start.timestampSeconds : undefined,
  }
}

export function isDcaScheduleCurrent(schedule: DcaSchedule): boolean {
  const now = Math.floor(Date.now() / 1000)
  if (schedule.orderFields.startTime) return schedule.orderFields.startTime > now
  return schedule.validTo + Math.max(0, now - schedule.firstPartStartTime) <= Number(maxUint32)
}

function getPreviewStart(startDateInput: string, nowSeconds: number, batch?: BatchSchedule): DcaScheduleInput['start'] {
  if (!startDateInput)
    return batch
      ? { kind: 'nextBatch', timestampSeconds: batch.nextBatch }
      : { kind: 'now', timestampSeconds: nowSeconds }

  const requested = Date.parse(startDateInput) / 1000
  if (!batch) return { kind: 'scheduled', timestampSeconds: requested }

  // Keep the selected batch fixed even when nextBatch advances past it.
  const { nextBatch, intervalSeconds } = batch
  const intervals = Math.ceil((requested - nextBatch) / intervalSeconds)
  return { kind: 'scheduled', timestampSeconds: nextBatch + intervals * intervalSeconds }
}
