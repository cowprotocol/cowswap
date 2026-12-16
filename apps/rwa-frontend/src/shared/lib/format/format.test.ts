import {
  formatCompactUsd,
  formatDate,
  formatDuration,
  formatExactPercent,
  formatExactUsd,
  formatPercent,
  formatTokenAmount,
  formatUsd,
  formatWithMinimum,
  isSameFormattedValue,
} from './format'

describe('formatDate', () => {
  it('formats an ISO date as day, short month and year in UTC', () => {
    expect(formatDate('2026-09-14T23:30:00.000Z')).toBe('14 Sep 2026')
  })

  it('returns a dash for a missing or invalid date', () => {
    expect(formatDate(null)).toBe('—')
    expect(formatDate('soon')).toBe('—')
  })
})

describe('formatDuration', () => {
  it('formats minutes, then whole hours, then whole days', () => {
    expect(formatDuration(24)).toBe('24 min')
    expect(formatDuration(150)).toBe('2h')
    expect(formatDuration(3 * 24 * 60 + 5)).toBe('3d')
  })
})

describe('formatWithMinimum', () => {
  const formatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  it('formats values that round to a non-zero number as usual', () => {
    expect(formatWithMinimum(0, formatter)).toBe('0.00')
    expect(formatWithMinimum(0.005, formatter)).toBe('0.01')
    expect(formatWithMinimum(1.234, formatter)).toBe('1.23')
  })

  it('shows a bound for a non-zero value that rounds to zero', () => {
    expect(formatWithMinimum(0.0018, formatter)).toBe('<0.01')
    expect(formatWithMinimum(-0.0018, formatter)).toBe('-<0.01')
  })
})

describe('exact values', () => {
  it('rounds USD and percent to 6 decimals', () => {
    expect(formatExactUsd(177145659)).toBe('$177,145,659.00')
    expect(formatExactUsd(0.00421234567)).toBe('$0.004212')
    expect(formatExactPercent(-1.01161837364345)).toBe('-1.011618%')
    expect(formatExactPercent(0)).toBe('0%')
  })

  it('shows a bound below 6 decimals', () => {
    expect(formatExactUsd(0.0000001)).toBe('<$0.000001')
    expect(formatExactPercent(0.00000001)).toBe('+<0.000001%')
  })
})

describe('tiny amounts', () => {
  it('shows a bound instead of zero', () => {
    expect(formatUsd(0.004)).toBe('<$0.01')
    expect(formatCompactUsd(0.004)).toBe('<$0.01')
    expect(formatPercent(0.0036)).toBe('+<0.01%')
    expect(formatPercent(-0.0036)).toBe('-<0.01%')
    expect(formatTokenAmount('100000000000', 18)).toBe('<0.000001')
  })

  it('keeps zero and larger values', () => {
    expect(formatUsd(0)).toBe('$0.00')
    expect(formatPercent(0)).toBe('0.00%')
    expect(formatPercent(1.5)).toBe('+1.50%')
    expect(formatPercent(-1.5)).toBe('-1.50%')
    expect(formatPercent(1.015)).toBe('+1.01%')
    expect(formatPercent(1234.5)).toBe('+1234.50%')
  })
})

describe('isSameFormattedValue', () => {
  it('ignores trailing zeros of the fraction', () => {
    expect(isSameFormattedValue('+1.50%', '+1.5%')).toBe(true)
    expect(isSameFormattedValue('0.00%', '0%')).toBe(true)
    expect(isSameFormattedValue('5.00', '5')).toBe(true)
    expect(isSameFormattedValue('$1,000.00', '$1,000')).toBe(true)
  })

  it('tells rounded values apart', () => {
    expect(isSameFormattedValue('$600.12', '$600.123456')).toBe(false)
    expect(isSameFormattedValue('<$0.01', '$0.0042')).toBe(false)
    expect(isSameFormattedValue('$526M', '$526,000,000.00')).toBe(false)
    expect(isSameFormattedValue('100', '1')).toBe(false)
  })
})
