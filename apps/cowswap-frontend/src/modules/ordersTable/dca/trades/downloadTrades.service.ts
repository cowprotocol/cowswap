import { createTradeCsv } from './dcaTradeHistory.utils'

import type { DcaPastTrade, PastTradePlan } from './dcaPastTrades.types'

export function downloadTrades(plan: PastTradePlan, trades: readonly DcaPastTrade[]): void {
  const blob = new Blob([createTradeCsv(plan, trades)], { type: 'text/csv;charset=utf-8' })
  const anchor = document.createElement('a')
  anchor.href = URL.createObjectURL(blob)
  anchor.download = 'dca-past-trades.csv'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(anchor.href), 1000)
}
