import { USDC_MAINNET, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { CurrencyAmount, Fraction, Token } from '@cowprotocol/currency'

import { getDcaDefaultLimit, getDcaMinimumPerTrade, getDcaPriceSide } from './dcaPriceLimit.utils'
import { buildDcaSchedule, DCA_CADENCES, getDcaTradeCount } from './dcaSchedule.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'

const weth = WRAPPED_NATIVE_CURRENCIES[1]
const sellPerTrade = CurrencyAmount.fromRawAmount(USDC_MAINNET, 100_000_000n)
const start = { kind: 'now', timestampSeconds: 1_794_787_200 } as const
const draft: DcaDraft = { cadence: 'every2weeks', term: 'custom', customUnits: '8', startsAt: '', limit: null }

describe('DCA schedule and price', () => {
  it('uses the full spend and rounds the minimum up per trade', () => {
    const minimum = getDcaMinimumPerTrade(sellPerTrade, weth, { side: 'cap', price: new Fraction(3000) })
    expect(minimum?.quotient).toBe(33_333_333_333_333_334n)
    const schedule = buildDcaSchedule({
      sellPerTrade,
      tradeCount: getDcaTradeCount(draft),
      intervalMs: DCA_CADENCES.every2weeks.interval,
      start,
    })
    expect(schedule).toMatchObject({
      orderFields: { numOfParts: 4, sellAmount: { quotient: 400_000_000n }, startTime: 0, timeInterval: 1_209_600 },
      firstWindowStart: start.timestampSeconds,
      validTo: start.timestampSeconds + 4 * 1_209_600 - 1,
    })
  })

  it('honors a forced duration in minutes and rejects partial windows', () => {
    const week = 7 * 24 * 60
    expect(getDcaTradeCount(draft, 12 * week)).toBe(6)
    for (const tradeCount of [getDcaTradeCount(draft, 5 * week), getDcaTradeCount({ ...draft, customUnits: '5' }), 1]) {
      expect(
        buildDcaSchedule({ sellPerTrade, tradeCount, intervalMs: DCA_CADENCES.every2weeks.interval, start }),
      ).toEqual({ error: 'tradeCount' })
    }
  })

  it('prices the non-stable asset or the more expensive volatile asset', () => {
    const other = new Token(1, '0x0000000000000000000000000000000000000002', 18)
    expect(getDcaPriceSide(USDC_MAINNET, weth)).toBe('cap')
    expect(getDcaPriceSide(weth, USDC_MAINNET)).toBe('floor')
    expect(getDcaPriceSide(weth, other, new Fraction(10))).toBe('floor')
    expect(getDcaPriceSide(other, weth, new Fraction(1, 10))).toBe('cap')
    const minimum = getDcaMinimumPerTrade(CurrencyAmount.fromRawAmount(weth, 10n ** 18n), USDC_MAINNET, {
      side: 'floor',
      price: new Fraction(2000),
    })
    expect(minimum?.quotient).toBe(2_000_000_000n)
    expect(getDcaDefaultLimit('floor', 'every1day', 30)).toBe(30)
    expect(getDcaDefaultLimit('cap', 'every30days', 3)).toBe(100)
  })
})
