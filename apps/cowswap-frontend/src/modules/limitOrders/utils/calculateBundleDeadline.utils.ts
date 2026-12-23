import { areAddressesEqual } from '@cowprotocol/cow-sdk'

import { Timestamp } from 'types'

import type { SerializedOrder } from 'legacy/state/orders/actions'
import type { OrdersStateNetwork } from 'legacy/state/orders/reducer'

import type { TradeQuoteState } from 'modules/tradeQuote'

import { calculateLimitOrdersDeadline } from './calculateLimitOrdersDeadline'

import type { LimitOrdersSettingsState } from '../state/limitOrdersSettingsAtom'

type OrderPair = Pick<SerializedOrder, 'owner' | 'sellToken' | 'buyToken'>

/**
 * Bundled orders are posted before the wallet confirms them. A custom deadline is a fixed timestamp,
 * so retrying after a rejection would rebuild the same UID and the API would refuse it as a duplicate.
 * Each deadline that is already taken moves the retry one second earlier.
 */
export function calculateBundleDeadline(
  settingsState: LimitOrdersSettingsState,
  quoteState: TradeQuoteState,
  usedDeadlines: Set<Timestamp>,
): Timestamp {
  const deadline = calculateLimitOrdersDeadline(settingsState, quoteState)

  if (deadline !== settingsState.customDeadlineTimestamp) return deadline

  let validTo = deadline
  while (usedDeadlines.has(validTo)) validTo -= 1

  return validTo * 1000 > Date.now() ? validTo : deadline
}

export function getUsedDeadlines(ordersState: OrdersStateNetwork | undefined, pair: OrderPair): Set<Timestamp> {
  const { lastCheckedBlock: _, ...orderLists } = ordersState ?? {}

  return new Set(
    Object.values(orderLists)
      .flatMap((orders) => Object.values(orders))
      .flatMap((item) => (item && isSamePair(item.order, pair) ? [Number(item.order.validTo)] : [])),
  )
}

function isSamePair(order: OrderPair, pair: OrderPair): boolean {
  return (
    areAddressesEqual(order.owner, pair.owner) &&
    areAddressesEqual(order.sellToken, pair.sellToken) &&
    areAddressesEqual(order.buyToken, pair.buyToken)
  )
}
