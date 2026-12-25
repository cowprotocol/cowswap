import type { OpenOrder } from '../api/openOrders'

export function getChainOrders(orders: OpenOrder[], chainId: number): OpenOrder[] {
  return orders.filter((order) => order.chainId === chainId)
}

export function mergeCheckedOrders(
  loaded: OpenOrder[],
  known: OpenOrder[],
  isChecked: (order: OpenOrder) => boolean,
): OpenOrder[] {
  const checked = known.filter(isChecked)
  const unchecked = loaded.filter((order) => !isChecked(order))

  return checked.length ? sortNewestFirst([...checked, ...unchecked]) : unchecked
}

export function sortNewestFirst(orders: OpenOrder[]): OpenOrder[] {
  return [...orders].sort((a, b) => b.creationDate.localeCompare(a.creationDate))
}
