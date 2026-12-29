import type { CurrencyAmount, Token } from '@cowprotocol/currency'

import { buildDcaSchedule, DCA_CADENCES, getDcaTradeCount, type DcaScheduleInput } from './dcaSchedule.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'

export interface DcaTiming {
  interval: number
  tradePresets: number[]
  tradeCount: number
  widgetDeadline: number | undefined
  schedule: ReturnType<typeof buildDcaSchedule> | undefined
  startInPast: boolean
}

export function getDcaTiming(
  draft: DcaDraft,
  sellPerTrade: CurrencyAmount<Token> | undefined,
  nowSeconds: number,
  widgetDeadline: number | undefined,
): DcaTiming {
  const { interval, tradePresets } = DCA_CADENCES[draft.cadence]
  const tradeCount = getDcaTradeCount(draft, widgetDeadline)
  const start = getPreviewStart(widgetDeadline === undefined ? draft.startsAt : '', nowSeconds)
  const startInPast = start.kind === 'scheduled' && start.timestampSeconds <= nowSeconds
  const schedule = sellPerTrade
    ? buildDcaSchedule({
        sellPerTrade,
        tradeCount,
        intervalMs: interval,
        start,
      })
    : undefined
  return {
    interval,
    tradePresets,
    tradeCount,
    widgetDeadline,
    schedule,
    startInPast,
  }
}

function getPreviewStart(startsAt: string, nowSeconds: number): DcaScheduleInput['start'] {
  if (startsAt) return { kind: 'scheduled', timestampSeconds: Date.parse(startsAt) / 1000 }
  return { kind: 'now', timestampSeconds: nowSeconds }
}
