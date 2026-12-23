export interface TabDataState {
  data: readonly unknown[] | undefined
  dataUpdatedAt: number
  error: Error | null
  isFetching: boolean
}

export function isWaitingForTabData(
  { data, dataUpdatedAt, error, isFetching }: TabDataState,
  tabOpenedAt: number,
): boolean {
  if (dataUpdatedAt >= tabOpenedAt) return false

  return isFetching || (error !== null && !data?.length)
}
