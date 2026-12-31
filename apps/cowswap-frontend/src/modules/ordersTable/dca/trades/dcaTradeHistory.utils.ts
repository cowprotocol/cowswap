import type { DcaPastTrade } from './dcaPastTrades.types'
export const PAGE_SIZE = 50

export function findTradeIndex(trades: readonly DcaPastTrade[], number: string, date: string): number {
  return trades.findIndex((trade) => (date ? utcTradeDate(trade.start) === date : trade.number === Number(number)))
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
