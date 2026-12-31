import { findTradeIndex, getTradePage, utcTradeDate } from './dcaTradeHistory.utils'

import type { DcaPastTrade } from '../dcaPastTrades.types'

const trades: DcaPastTrade[] = Array.from({ length: 101 }, (_, i) => ({
  number: 101 - i,
  start: Date.UTC(2026, 0, 101 - i) / 1000,
  status: 'skipped',
}))

describe('Past trades', () => {
  it('finds a trade by number or UTC date after pagination and sorting', () => {
    expect(findTradeIndex(trades, '1', '')).toBe(100)
    expect(findTradeIndex(trades, '101', '2026-01-02')).toBe(99)
    expect(findTradeIndex([...trades].reverse(), '1', '')).toBe(0)
    expect(findTradeIndex(trades, '102', '')).toBe(-1)
  })
  it('uses UTC across month and year boundaries', () => {
    expect(utcTradeDate(trades[100].start, 7)).toBe('2025-12-25')
    expect(findTradeIndex(trades, '', utcTradeDate(trades[0].start, 30))).toBe(30)
  })
})

it('filters and sorts without changing the source order and clamps the page', () => {
  const parts: DcaPastTrade[] = [
    { number: 1, start: 100, status: 'filled' },
    { number: 2, start: 200, status: 'skipped' },
    { number: 3, start: 300, status: 'filled' },
  ]
  const result = getTradePage(parts, 'filled', true, 2)
  expect(result.filtered.map((part) => part.number)).toEqual([3, 1])
  expect(result.current).toBe(1)
  expect(parts.map((part) => part.number)).toEqual([1, 2, 3])
})
