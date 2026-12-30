import { USDC_MAINNET, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { CurrencyAmount, Fraction, Token } from '@cowprotocol/currency'

import { getPriceWarning } from './dcaPriceDetails.utils'
import {
  getDefaultPriceProtectionPercent,
  getDcaMinPartLimit,
  getDefaultPriceProtectionKind,
  looksLikeDollarPrice,
} from './dcaPriceProtection.utils'
import { buildDcaSchedule, DCA_CADENCES, getDcaNumberOfParts, getWeeklyAlternative } from './dcaSchedule.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'

const weth = WRAPPED_NATIVE_CURRENCIES[1]
const partSellAmount = CurrencyAmount.fromRawAmount(USDC_MAINNET, 100_000_000n)
const start = { kind: 'now', timestampSeconds: 1_794_787_200 } as const
const draft: DcaDraft = {
  cadence: 'every2weeks',
  durationPreset: 'custom',
  customDurationInput: '8',
  startDateInput: '',
  limit: null,
}

describe('DCA schedule and price', () => {
  it('distinguishes a near cap from a market move into the warning range', () => {
    expect(getPriceWarning(5, true, 5)?.marketMoved).toBe(false)
    expect(getPriceWarning(5, true, 25)?.marketMoved).toBe(true)
    expect(getPriceWarning(5, true)?.kind).toBe('near')
    expect(getPriceWarning(-1, true, 25)?.kind).toBe('outside')
    expect(getPriceWarning(5, false, 25)?.kind).toBe('outside')
  })

  it('uses the full spend and rounds the minimum up per trade', () => {
    const minimum = getDcaMinPartLimit(partSellAmount, weth, {
      priceProtectionKind: 'cap',
      worstAcceptedPrice: new Fraction(3000),
    })
    expect(minimum?.quotient).toBe(33_333_333_333_333_334n)
    const schedule = buildDcaSchedule({
      partSellAmount,
      numOfParts: getDcaNumberOfParts(draft),
      intervalMs: DCA_CADENCES.every2weeks.intervalMs,
      start,
    })
    expect(schedule).toMatchObject({
      orderFields: { numOfParts: 4, sellAmount: { quotient: 400_000_000n }, startTime: 0, timeInterval: 1_209_600 },
      firstPartStartTime: start.timestampSeconds,
      lastPartStartTime: start.timestampSeconds + 3 * 1_209_600,
      validTo: start.timestampSeconds + 4 * 1_209_600 - 1,
    })
  })

  it('honors a forced duration in minutes and rejects partial windows', () => {
    const week = 7 * 24 * 60
    expect(getDcaNumberOfParts(draft, 12 * week)).toBe(6)
    for (const numOfParts of [
      getDcaNumberOfParts(draft, 5 * week),
      getDcaNumberOfParts({ ...draft, customDurationInput: '5' }),
      1,
    ]) {
      expect(
        buildDcaSchedule({ partSellAmount, numOfParts, intervalMs: DCA_CADENCES.every2weeks.intervalMs, start }),
      ).toEqual({ error: 'numOfParts' })
    }
  })

  it('prices the non-stable asset or the more expensive volatile asset', () => {
    const other = new Token(1, '0x0000000000000000000000000000000000000002', 18)
    expect(getDefaultPriceProtectionKind(USDC_MAINNET, weth)).toBe('cap')
    expect(getDefaultPriceProtectionKind(weth, USDC_MAINNET)).toBe('floor')
    expect(getDefaultPriceProtectionKind(weth, other, new Fraction(10))).toBe('floor')
    expect(getDefaultPriceProtectionKind(other, weth, new Fraction(1, 10))).toBe('cap')
    const minimum = getDcaMinPartLimit(CurrencyAmount.fromRawAmount(weth, 10n ** 18n), USDC_MAINNET, {
      priceProtectionKind: 'floor',
      worstAcceptedPrice: new Fraction(2000),
    })
    expect(minimum?.quotient).toBe(2_000_000_000n)
    expect(getDefaultPriceProtectionPercent('floor', 'every1day', 30)).toBe(30)
    expect(getDefaultPriceProtectionPercent('cap', 'every30days', 3)).toBe(100)
  })
})

describe('DCA dollar price detection', () => {
  it.each([
    [500, false],
    [1000, true],
    [2500, true],
    [3500, true],
  ])('checks %i UNI against both interpretations', (price, expected) => {
    expect(looksLikeDollarPrice(new Fraction(price), new Fraction(335), new Fraction(462, 100))).toBe(expected)
  })

  it('requires a strictly closer USD price and a token price outside half to double market', () => {
    const market = new Fraction(100)
    expect(looksLikeDollarPrice(new Fraction(25), market, new Fraction(1, 4))).toBe(true)
    expect(looksLikeDollarPrice(new Fraction(50), market, new Fraction(1, 2))).toBe(false)
    expect(looksLikeDollarPrice(new Fraction(200), market, new Fraction(2))).toBe(false)
    expect(looksLikeDollarPrice(new Fraction(300), market, new Fraction(9))).toBe(false)
    expect(looksLikeDollarPrice(new Fraction(300), market, new Fraction(10))).toBe(false)
    expect(looksLikeDollarPrice(new Fraction(0), market, new Fraction(2))).toBe(false)
  })
})

it('rounds weekly buys down to stay within the daily budget', () => {
  const schedule = buildDcaSchedule({
    partSellAmount: CurrencyAmount.fromRawAmount(USDC_MAINNET, 1_000_001n),
    numOfParts: 30,
    intervalMs: DCA_CADENCES.every1day.intervalMs,
    start,
  })
  if ('error' in schedule) throw new Error(schedule.error)
  expect(getWeeklyAlternative('every1day', schedule)).toEqual({
    weeks: 4,
    amount: '7.500007',
    budget: '30.000028',
    symbol: 'USDC',
  })
  expect(getWeeklyAlternative('every1week', schedule)).toBeUndefined()
  expect(getWeeklyAlternative('every1day')).toBeUndefined()
})
