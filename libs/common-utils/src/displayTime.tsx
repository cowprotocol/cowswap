import ms from 'ms'

const [oneD, oneH, oneM, oneS] = [ms('1d'), ms('1h'), ms('1m'), ms('1s')]

/**
 * Formats time in milliseconds into a human-readable string
 * @param time Time in milliseconds
 * @param expandedUnits If true, uses short unit names (e.g., "30 sec", "5 min", "2 hr") instead of narrow ones (e.g., "30s", "5m", "2h")
 * @param locale Language of the unit names, defaults to English
 * @returns Formatted time string
 */
export function displayTime(time: number, expandedUnits = false, locale = 'en-US'): string {
  const timeMs = ms(`${time}ms`)
  const days = Math.floor(timeMs / oneD)
  const hours = Math.floor((timeMs % oneD) / oneH)
  const minutes = Math.floor((timeMs % oneH) / oneM)
  const seconds = Math.floor((timeMs % oneM) / oneS)

  const unitDisplay = expandedUnits ? 'short' : 'narrow'
  const format = (value: number, unit: string): string =>
    new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay }).format(value)

  const results = (
    [
      [days, 'day'],
      [hours, 'hour'],
      [minutes, 'minute'],
      [seconds, 'second'],
    ] as const
  )
    .filter(([value]) => !!value)
    .map(([value, unit]) => format(value, unit))

  if (results.length) {
    return results.join(' ')
  }

  return format(0, 'second')
}
