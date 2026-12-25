import type { OpenOrder } from '../api/openOrders'

export function getChainOrders(orders: OpenOrder[], chainId: number): OpenOrder[] {
  return orders.filter((order) => order.chainId === chainId)
}

export function replaceChainOrders(orders: OpenOrder[], chainId: number, chainOrders: OpenOrder[]): OpenOrder[] {
  return sortNewestFirst([...orders.filter((order) => order.chainId !== chainId), ...chainOrders])
}

export function sortNewestFirst(orders: OpenOrder[]): OpenOrder[] {
  return [...orders].sort((a, b) => b.creationDate.localeCompare(a.creationDate))
}
