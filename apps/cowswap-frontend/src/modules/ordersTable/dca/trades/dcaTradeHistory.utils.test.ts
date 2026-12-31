import { createTradeCsv, findTradeIndex } from './dcaTradeHistory.utils'

import type { DcaPastTrade, PastTradePlan } from './dcaPastTrades.types'

const plan: PastTradePlan = {
  partSellAmount: '1',
  sellSymbol: '=1+1',
  buySymbol: 'a,"b"',
  cadence: 'Every day',
  numOfParts: 365,
  priceProtectionKind: 'cap',
}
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
  it('exports every page and quotes untrusted token symbols', () => {
    const rows = createTradeCsv(plan, trades).split('\r\n')
    expect(rows).toHaveLength(102)
    expect(rows.at(-1)).toContain('"1","2026-01-01T00:00:00.000Z"')
    expect(rows[1]).toContain(`"'=1+1","","a,""b"""`)
  })
})
