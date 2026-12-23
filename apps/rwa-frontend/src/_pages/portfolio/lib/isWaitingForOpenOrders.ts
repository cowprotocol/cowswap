export interface OpenOrdersState {
  data: readonly unknown[] | undefined
  dataUpdatedAt: number
  error: Error | null
  isFetching: boolean
}

export function isWaitingForOpenOrders(
  { data, dataUpdatedAt, error, isFetching }: OpenOrdersState,
  tabOpenedAt: number,
): boolean {
  if (data?.length || dataUpdatedAt >= tabOpenedAt) return false

  return isFetching || error !== null
}
