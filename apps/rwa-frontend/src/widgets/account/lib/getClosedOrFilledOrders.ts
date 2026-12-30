import type { OpenOrder } from '../api/openOrders'

export function getClosedOrFilledOrders(known: OpenOrder[], latest: OpenOrder[]): OpenOrder[] {
  const filledFractions = new Map(latest.map(({ uid, filledFraction }) => [uid, filledFraction]))

  return known.filter(({ uid, filledFraction }) => filledFractions.get(uid) !== filledFraction)
}
