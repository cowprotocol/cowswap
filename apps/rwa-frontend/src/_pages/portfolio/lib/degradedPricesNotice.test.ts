import { getDegradedPricesNotice, shouldShowPricesNotice } from './degradedPricesNotice'

import { formatLocalTime } from '@/shared/lib/format'

describe('getDegradedPricesNotice', () => {
  it('says the shown values are from the last successful load', () => {
    expect(getDegradedPricesNotice(true)).toEqual({
      label: 'Prices may be outdated',
      hint: 'Live market prices could not be refreshed. These values are from the last successful load. Click to retry.',
      idleAriaLabel: 'Prices may be outdated. Retry loading prices',
    })
  })

  it('does not claim a last successful load when holdings are unpriced', () => {
    expect(getDegradedPricesNotice(false)).toEqual({
      label: 'Prices unavailable',
      hint: 'Live market prices could not be loaded. Click to retry.',
      idleAriaLabel: 'Prices unavailable. Retry loading prices',
    })
  })

  it('says when a retry can run again', () => {
    const retryAt = Date.parse('2026-12-22T17:28:13.327Z')
    const retryTime = formatLocalTime(retryAt)

    expect(getDegradedPricesNotice(true, retryAt, retryAt - 1_000)).toEqual({
      label: 'Prices may be outdated',
      hint: `Live market prices could not be refreshed. These values are from the last successful load. Retry available at ${retryTime}.`,
      idleAriaLabel: `Prices may be outdated. Retry available at ${retryTime}`,
    })
  })
})

describe('shouldShowPricesNotice', () => {
  it('hides the chip when the footer already shows when prices were updated', () => {
    expect(shouldShowPricesNotice(true, false, true, '2026-12-22T17:09:30Z')).toBe(false)
  })

  it('shows the chip when a price load failed and no update time is available', () => {
    expect(shouldShowPricesNotice(true, false, true, null)).toBe(true)
  })

  it('hides the chip while prices are loading or holdings are empty', () => {
    expect(shouldShowPricesNotice(true, true, true, null)).toBe(false)
    expect(shouldShowPricesNotice(false, false, true, null)).toBe(false)
    expect(shouldShowPricesNotice(true, false, false, null)).toBe(false)
  })
})
