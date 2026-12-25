export interface TabDataState {
  data: readonly unknown[] | undefined
  dataUpdatedAt: number
  error: Error | null
  /** Milliseconds, the last failed load, `0` without one */
  errorUpdatedAt: number
  isFetching: boolean
}

export function isWaitingForTabData(
  { data, dataUpdatedAt, error, errorUpdatedAt, isFetching }: TabDataState,
  pageOpenedAt: number,
): boolean {
  const hasRows = !!data?.length

  if (dataUpdatedAt >= pageOpenedAt || (hasRows && errorUpdatedAt >= pageOpenedAt)) return false

  return isFetching || (error !== null && !hasRows)
}
