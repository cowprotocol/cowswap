import { formatLocalTime } from '@/shared/lib/format'

export interface DegradedPricesNotice {
  label: string
  hint: string
  idleAriaLabel: string
}

export function getDegradedPricesNotice(
  hasPricedHoldings: boolean,
  retryAt: number | null = null,
  now: number = Date.now(),
): DegradedPricesNotice {
  const retryHint =
    retryAt !== null && retryAt > now ? `Retry available at ${formatLocalTime(retryAt)}.` : 'Click to retry.'
  const retryAria =
    retryAt !== null && retryAt > now ? `Retry available at ${formatLocalTime(retryAt)}` : 'Retry loading prices'

  if (hasPricedHoldings) {
    return {
      label: 'Prices may be outdated',
      hint: `Live market prices could not be refreshed. These values are from the last successful load. ${retryHint}`,
      idleAriaLabel: `Prices may be outdated. ${retryAria}`,
    }
  }

  return {
    label: 'Prices unavailable',
    hint: `Live market prices could not be loaded. ${retryHint}`,
    idleAriaLabel: `Prices unavailable. ${retryAria}`,
  }
}

export function shouldShowPricesNotice(
  hasHoldings: boolean,
  arePricesLoading: boolean,
  arePricesDegraded: boolean,
  pricesUpdatedAt: string | null,
): boolean {
  return hasHoldings && !arePricesLoading && arePricesDegraded && pricesUpdatedAt === null
}
