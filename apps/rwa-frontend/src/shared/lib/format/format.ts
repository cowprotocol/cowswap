import { formatUnits } from 'viem'

export const EMPTY_VALUE = '—'

const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const compactUsdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  // Node 22 ICU keeps the currency's 2-digit minimum under compact notation ("$526.00M")
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const tokenAmountFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 })

const EXACT_SIGNIFICANT_DIGITS = 15

const EXACT_FRACTION_DIGITS = 6

const exactNumberFormatter = new Intl.NumberFormat('en-US', { maximumSignificantDigits: EXACT_SIGNIFICANT_DIGITS })

const exactUsdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: EXACT_FRACTION_DIGITS,
})

const exactPercentFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: EXACT_FRACTION_DIGITS,
})

// `en-GB` writes September as "Sept" in recent ICU, so the "14 Sep 2026" order is built from `en-US` parts
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatCompactUsd(value: number | null | undefined): string {
  return value === null || value === undefined ? EMPTY_VALUE : formatWithMinimum(value, compactUsdFormatter)
}

/** `14 Sep 2026`, UTC */
export function formatDate(isoDate: string | null | undefined): string {
  const time = isoDate ? Date.parse(isoDate) : NaN

  if (Number.isNaN(time)) return EMPTY_VALUE

  const parts = Object.fromEntries(dateFormatter.formatToParts(time).map(({ type, value }) => [type, value]))

  return `${parts.day} ${parts.month} ${parts.year}`
}

export function formatDuration(minutes: number): string {
  if (minutes < MINUTES_PER_HOUR) return `${minutes} min`
  if (minutes < MINUTES_PER_DAY) return `${Math.floor(minutes / MINUTES_PER_HOUR)}h`

  return `${Math.floor(minutes / MINUTES_PER_DAY)}d`
}

export function formatExactNumber(value: number): string {
  return exactNumberFormatter.format(value)
}

export function formatExactPercent(value: number | null | undefined): string {
  return value === null || value === undefined ? EMPTY_VALUE : formatWithMinimum(value / 100, exactPercentFormatter)
}

export function formatExactTokenAmount(atoms: string, decimals: number | null | undefined): string {
  return decimals === null || decimals === undefined ? EMPTY_VALUE : formatUnits(BigInt(atoms), decimals)
}

export function formatExactUsd(value: number | null | undefined): string {
  return value === null || value === undefined ? EMPTY_VALUE : formatWithMinimum(value, exactUsdFormatter)
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return EMPTY_VALUE

  const sign = value > 0 ? '+' : value < 0 ? '-' : ''
  const fixed = Math.abs(value).toFixed(2)

  return value !== 0 && Number(fixed) === 0 ? `${sign}<0.01%` : `${sign}${fixed}%`
}

export function formatRange(low: number | null | undefined, high: number | null | undefined): string {
  if (low === null || low === undefined || high === null || high === undefined) return EMPTY_VALUE

  return `${formatUsd(low)} – ${formatUsd(high)}`
}

/** `atoms` is a decimal string of the token's smallest units */
export function formatTokenAmount(atoms: string, decimals: number | null | undefined): string {
  if (decimals === null || decimals === undefined) return EMPTY_VALUE

  return formatWithMinimum(toTokenUnits(atoms, decimals), tokenAmountFormatter)
}

export function formatUsd(value: number | null | undefined): string {
  return value === null || value === undefined ? EMPTY_VALUE : formatWithMinimum(value, usdFormatter)
}

export function formatWithMinimum(value: number, formatter: Intl.NumberFormat): string {
  if (value === 0 || formatter.format(Math.abs(value)) !== formatter.format(0)) return formatter.format(value)

  const { style, maximumFractionDigits = 0 } = formatter.resolvedOptions()
  const step = 10 ** -maximumFractionDigits / (style === 'percent' ? 100 : 1)

  return formatter.format(Math.sign(value) * step).replace(/^([+-]?)/, '$1<')
}

export function isSameFormattedValue(shown: string, exact: string): boolean {
  return withoutTrailingZeros(shown) === withoutTrailingZeros(exact)
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}

/** `atoms` is a decimal string of the token's smallest units */
export function toTokenUnits(atoms: string, decimals: number): number {
  return Number(formatUnits(BigInt(atoms), decimals))
}

function withoutTrailingZeros(formatted: string): string {
  return formatted.replace(/\.(\d*?)0+(?!\d)/g, (_match, digits: string) => (digits ? `.${digits}` : ''))
}
