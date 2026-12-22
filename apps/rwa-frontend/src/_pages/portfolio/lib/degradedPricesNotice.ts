export interface DegradedPricesNotice {
  label: string
  hint: string
  idleAriaLabel: string
}

export function getDegradedPricesNotice(hasPricedHoldings: boolean): DegradedPricesNotice {
  if (hasPricedHoldings) {
    return {
      label: 'Prices may be outdated',
      hint: 'Live market prices could not be refreshed. These values are from the last successful load. Click to retry.',
      idleAriaLabel: 'Prices may be outdated. Retry loading prices',
    }
  }

  return {
    label: 'Prices unavailable',
    hint: 'Live market prices could not be loaded. Click to retry.',
    idleAriaLabel: 'Prices unavailable. Retry loading prices',
  }
}
