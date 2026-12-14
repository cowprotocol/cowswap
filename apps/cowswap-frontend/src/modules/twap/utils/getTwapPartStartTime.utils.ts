import type { TWAPOrderStruct } from '../types'

type TwapPartTiming = Pick<TWAPOrderStruct, 't' | 'span'>

/**
 * Returns the scheduled part start as a Unix timestamp in seconds.
 * `t` is the interval between part starts. `span` is the part validity duration.
 * A zero `span` means the full interval (`t`), not zero seconds.
 *
 * Expiry is inclusive: validTo = start + (span || t) - 1.
 * The inverse calculation adds one second to recover the start.
 * For example, a 60-second part starts at 12:00:00 and expires at 12:00:59.
 */
export function getTwapPartStartTime(validTo: number, timing: TwapPartTiming): number {
  return validTo - lastSecondOffset(timing)
}

/**
 * @param firstStart - Start of the first part in Unix seconds.
 * @param index - Zero-based part index.
 * @param timing - Interval between starts (`t`) and active duration (`span`), in seconds. A zero `span` uses `t`.
 * @returns `start` and `validTo`, the first and last valid Unix seconds of this part.
 */
export function getTwapPartWindow(
  firstStart: number,
  index: number,
  timing: TwapPartTiming,
): { start: number; validTo: number } {
  const start = firstStart + index * timing.t
  return { start, validTo: start + lastSecondOffset(timing) }
}

function lastSecondOffset({ t, span }: TwapPartTiming): number {
  return (span || t) - 1
}
