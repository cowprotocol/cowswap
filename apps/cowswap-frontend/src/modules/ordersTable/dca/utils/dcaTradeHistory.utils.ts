import type { DcaPastTrade, TradeFilter } from '../dcaPastTrades.types'

export const PAGE_SIZE = 50

export function findTradeIndex(trades: readonly DcaPastTrade[], number: string, date: string): number {
  return trades.findIndex((trade) => (date ? utcTradeDate(trade.start) === date : trade.number === Number(number)))
}

export function getTradePage(
  trades: DcaPastTrade[],
  filter: TradeFilter,
  newest: boolean,
  page: number,
): {
  filtered: DcaPastTrade[]
  filled: number
  pages: number
  current: number
  count: number
  offset: number
} {
  const filtered = trades.filter((trade) => filter === 'all' || trade.status === filter)
  if (newest) filtered.reverse()
  const filled = trades.filter((trade) => trade.status === 'filled').length
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(pages, page)
  const count = filtered.length
  const offset = (current - 1) * PAGE_SIZE
  return { filtered, filled, pages, current, count, offset }
}

export function tradeDateLabel(start: number, locale: string, withYear: boolean): string {
  return new Date(start * 1000).toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: withYear ? 'numeric' : undefined,
    timeZone: 'UTC',
  })
}

export function utcTradeDate(start: number, daysAgo = 0): string {
  return new Date((start - daysAgo * 86400) * 1000).toISOString().slice(0, 10)
}
