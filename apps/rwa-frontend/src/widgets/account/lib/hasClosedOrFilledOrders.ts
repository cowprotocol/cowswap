import type { OpenOrder } from '../api/openOrders'

export function hasClosedOrFilledOrders(known: OpenOrder[] | undefined, latest: OpenOrder[]): boolean {
  if (!known?.length) return false

  const filledFractions = new Map(latest.map(({ uid, filledFraction }) => [uid, filledFraction]))

  return known.some(({ uid, filledFraction }) => filledFractions.get(uid) !== filledFraction)
}
