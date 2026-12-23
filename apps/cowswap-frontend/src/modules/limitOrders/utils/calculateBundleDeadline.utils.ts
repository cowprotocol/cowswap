import { Timestamp } from 'types'

import type { TradeQuoteState } from 'modules/tradeQuote'

import { calculateLimitOrdersDeadline } from './calculateLimitOrdersDeadline'

import type { LimitOrdersSettingsState } from '../state/limitOrdersSettingsAtom'

const CUSTOM_DEADLINE_ENTROPY_SECONDS = 30

/**
 * Bundled orders are posted before the wallet confirms them. A custom deadline is a fixed timestamp,
 * so retrying after a rejection would rebuild the same UID and the API would refuse it as a duplicate.
 * Ending up to 30 seconds earlier makes the retry unique and never outlives the chosen deadline.
 */
export function calculateBundleDeadline(
  settingsState: LimitOrdersSettingsState,
  quoteState: TradeQuoteState,
): Timestamp {
  const validTo = calculateLimitOrdersDeadline(settingsState, quoteState)

  if (validTo !== settingsState.customDeadlineTimestamp) return validTo

  return validTo - (Math.floor(Date.now() / 1000) % CUSTOM_DEADLINE_ENTROPY_SECONDS)
}
