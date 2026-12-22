import { getDegradedPricesNotice } from './degradedPricesNotice'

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
})
