import { getIsNativeToken } from '@cowprotocol/common-utils'

import type { AdvancedOrdersDerivedState } from 'modules/advancedOrders'

import { getTwapTotalAmount } from 'common/utils/twapOrderAmounts'

export function getDcaDerivedState(state: AdvancedOrdersDerivedState, numOfParts: number): AdvancedOrdersDerivedState {
  const { inputCurrencyAmount: partSellAmount, inputCurrencyFiatAmount: sellAmountPartFiat } = state
  const dca = { numOfParts, partSellAmount, sellAmountPartFiat }
  if (partSellAmount && getIsNativeToken(partSellAmount.currency)) {
    return { ...state, dca }
  }

  const total = partSellAmount ? getTwapTotalAmount(partSellAmount, numOfParts) : undefined
  return {
    ...state,
    inputCurrencyAmount: total ?? null,
    inputCurrencyFiatAmount: total ? (sellAmountPartFiat?.multiply(numOfParts) ?? null) : null,
    dca,
  }
}
