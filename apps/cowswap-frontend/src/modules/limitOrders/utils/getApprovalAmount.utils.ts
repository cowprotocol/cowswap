import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import type { TradeFlowContext } from '../services/types'

/** The amount the user is about to approve, which can be higher than the sell amount. */
export function getApprovalAmount(context: TradeFlowContext | null): CurrencyAmount<Currency> | undefined {
  if (!context) return undefined

  const { amountToApprove, postOrderParams } = context
  const { inputAmount } = postOrderParams

  if (amountToApprove === undefined) return inputAmount

  return CurrencyAmount.fromRawAmount(inputAmount.currency, amountToApprove.toString())
}
