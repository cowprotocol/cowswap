import type { QueryState } from '@tanstack/react-query'

type LoadState = Pick<QueryState, 'dataUpdatedAt' | 'errorUpdatedAt' | 'fetchStatus'>

export function getMsUntilRefetch(
  { dataUpdatedAt, errorUpdatedAt, fetchStatus }: LoadState,
  interval: number,
  now: number,
): number {
  if (fetchStatus !== 'idle') return interval

  return Math.min(interval, Math.max(1, Math.max(dataUpdatedAt, errorUpdatedAt) + interval - now))
}
