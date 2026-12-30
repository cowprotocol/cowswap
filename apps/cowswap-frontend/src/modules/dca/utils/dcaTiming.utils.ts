import { maxUint32 } from 'viem'

import type { CurrencyAmount, Token } from '@cowprotocol/currency'

import {
  buildDcaSchedule,
  DCA_CADENCES,
  getDcaNumberOfParts,
  type DcaScheduleInput,
  DcaSchedule,
} from './dcaSchedule.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'

export interface DcaTiming {
  intervalMs: number
  partPresets: number[]
  numOfParts: number
  widgetDeadline: number | undefined
  schedule: ReturnType<typeof buildDcaSchedule> | undefined
  startInPast: boolean
  batchStart?: number
}

type BatchSchedule = { nextBatch: number; intervalSeconds: number }

export function getDcaTiming(
  draft: Omit<DcaDraft, 'limit'>,
  partSellAmount: CurrencyAmount<Token> | undefined,
  nowSeconds: number,
  widgetDeadline: number | undefined,
  batch?: BatchSchedule,
  numOfParts = getDcaNumberOfParts(draft, widgetDeadline),
): DcaTiming {
  const { intervalMs, partPresets } = DCA_CADENCES[draft.cadence]
  const start = getPreviewStart(widgetDeadline === undefined ? draft.startsAt : '', nowSeconds, batch)
  const startInPast =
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
    widgetDeadline,
    schedule,
    startInPast,
    batchStart: batch && !startInPast ? start.timestampSeconds : undefined,
  }
}

export function isDcaScheduleCurrent(schedule: DcaSchedule): boolean {
  const now = Math.floor(Date.now() / 1000)
  if (schedule.orderFields.startTime) return schedule.orderFields.startTime > now
  return schedule.validTo + Math.max(0, now - schedule.firstPartStartTime) <= Number(maxUint32)
}

function getPreviewStart(startsAt: string, nowSeconds: number, batch?: BatchSchedule): DcaScheduleInput['start'] {
  if (!startsAt)
    return batch
      ? { kind: 'nextBatch', timestampSeconds: batch.nextBatch }
      : { kind: 'now', timestampSeconds: nowSeconds }

  const requested = Date.parse(startsAt) / 1000
  if (!batch) return { kind: 'scheduled', timestampSeconds: requested }

  // Keep the selected batch fixed even when nextBatch advances past it.
  const { nextBatch, intervalSeconds } = batch
  const intervals = Math.ceil((requested - nextBatch) / intervalSeconds)
  return { kind: 'scheduled', timestampSeconds: nextBatch + intervals * intervalSeconds }
}
