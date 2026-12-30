import { getIsNativeToken } from '@cowprotocol/common-utils'

import type { AdvancedOrdersDerivedState } from 'modules/advancedOrders'

import { getTwapTotalAmount } from 'common/utils/twapOrderAmounts'

export function getDcaDerivedState(state: AdvancedOrdersDerivedState, tradeCount: number): AdvancedOrdersDerivedState {
  const { inputCurrencyAmount: sellAmountPerTrade, inputCurrencyFiatAmount: sellFiatAmountPerTrade } = state
  const dca = { tradeCount, sellAmountPerTrade, sellFiatAmountPerTrade }
  if (sellAmountPerTrade && getIsNativeToken(sellAmountPerTrade.currency)) {
    return { ...state, dca }
  }

  const total = sellAmountPerTrade ? getTwapTotalAmount(sellAmountPerTrade, tradeCount) : undefined
  return {
    ...state,
    inputCurrencyAmount: total ?? null,
    inputCurrencyFiatAmount: total ? (sellFiatAmountPerTrade?.multiply(tradeCount) ?? null) : null,
    dca,
  }
}
