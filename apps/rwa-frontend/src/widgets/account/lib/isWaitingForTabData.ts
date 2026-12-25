import type { Activity } from '../api/activity'

export interface TabDataState {
  data: readonly unknown[] | undefined
  dataUpdatedAt: number
  error: Error | null
  /** Milliseconds, the last failed load, `0` without one */
  errorUpdatedAt: number
  isFetching: boolean
}

export function isWaitingForActivity(
  activity: Omit<TabDataState, 'data'> & { data: readonly Activity[] | undefined },
  pageOpenedAt: number,
): boolean {
  return !activity.data?.some(({ filledOrder }) => filledOrder) && isWaitingForTabData(activity, pageOpenedAt)
}

export function isWaitingForTabData(
  { data, dataUpdatedAt, error, errorUpdatedAt, isFetching }: TabDataState,
  pageOpenedAt: number,
): boolean {
  const hasRows = !!data?.length

  if (dataUpdatedAt >= pageOpenedAt || (hasRows && errorUpdatedAt >= pageOpenedAt)) return false

  return isFetching || (error !== null && !hasRows)
}
