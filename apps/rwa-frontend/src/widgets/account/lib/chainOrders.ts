import { replaceEqualDeep } from '@tanstack/react-query'

import type { OpenOrder } from '../api/openOrders'

export interface OrdersRefresh {
  /** Open orders among `checkedUids` */
  orders: OpenOrder[]
  checkedUids: string[]
}

/** Skips the orders that have changed since the refresh was started with `before` */
export function applyOrdersRefresh(
  current: OpenOrder[],
  before: OpenOrder[],
  { orders, checkedUids }: OrdersRefresh,
): OrdersRefresh {
  const applied = new Set(
    checkedUids.filter((uid) => isOrderUnchanged(findOrder(before, uid), findOrder(current, uid))),
  )

  return {
    orders: sortNewestFirst([
      ...current.filter(({ uid }) => !applied.has(uid)),
      ...orders.filter(({ uid }) => applied.has(uid)),
    ]),
    checkedUids: [...applied],
  }
}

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

function findOrder(orders: OpenOrder[], uid: string): OpenOrder | undefined {
  return orders.find((order) => order.uid === uid)
}

function isOrderUnchanged(before: OpenOrder | undefined, current: OpenOrder | undefined): boolean {
  return replaceEqualDeep(before, current) === before
}
