import type { DcaPastTrade, PastTradePlan } from './dcaPastTrades.types'
export const PAGE_SIZE = 50

export function createTradeCsv(plan: PastTradePlan, trades: readonly DcaPastTrade[]): string {
  const rows = [
    ['Trade', 'Scheduled (UTC)', 'Status', 'Sold', 'Sell token', 'Received', 'Buy token', 'Surplus (%)', 'Order UID'],
    ...trades.map((trade) => [
      trade.number,
      new Date(trade.start * 1000).toISOString(),
      trade.status,
      trade.sold,
      plan.sellSymbol,
      trade.received,
      plan.buySymbol,
      trade.surplus,
      trade.orderId,
    ]),
  ]
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function findTradeIndex(trades: readonly DcaPastTrade[], number: string, date: string): number {
  return trades.findIndex((trade) =>
    date ? new Date(trade.start * 1000).toISOString().slice(0, 10) === date : trade.number === Number(number),
  )
}

function csvCell(value: string | number | undefined): string {
  const cell = String(value ?? '')
  const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(cell) ? "'" + cell : cell
  return '"' + safe.replaceAll('"', '""') + '"'
}
