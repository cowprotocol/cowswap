export interface TabDataState {
  data: readonly unknown[] | undefined
  dataUpdatedAt: number
  error: Error | null
  isFetching: boolean
}

export function isWaitingForTabData(
  { data, dataUpdatedAt, error, isFetching }: TabDataState,
  pageOpenedAt: number,
): boolean {
  if (!data) return isFetching || error !== null

  return !data.length && error !== null && dataUpdatedAt < pageOpenedAt
}
