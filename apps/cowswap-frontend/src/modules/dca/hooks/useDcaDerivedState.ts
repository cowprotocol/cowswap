import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { getIsNativeToken } from '@cowprotocol/common-utils'
import { TradeType } from '@cowprotocol/widget-lib'

import type { AdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useInjectedWidgetDeadline } from 'modules/injectedWidget'

import { getTwapTotalAmount } from 'common/utils/twapOrderAmounts'

import { dcaScheduleDraftAtom } from '../state/dcaDraft.atoms'
import { getDcaTradeCount } from '../utils/dcaSchedule.utils'

export function useDcaDerivedState(state: AdvancedOrdersDerivedState, isDca: boolean): AdvancedOrdersDerivedState {
  const draft = useAtomValue(dcaScheduleDraftAtom)
  const deadline = useInjectedWidgetDeadline(TradeType.ADVANCED)
  const tradeCount = getDcaTradeCount(draft, deadline)
  return useMemo(() => {
    if (!isDca) return state

    const { inputCurrencyAmount: sellAmountPerTrade, inputCurrencyFiatAmount: sellFiatAmountPerTrade } = state
    if (sellAmountPerTrade && getIsNativeToken(sellAmountPerTrade.currency)) {
      return { ...state, dca: { tradeCount, sellAmountPerTrade, sellFiatAmountPerTrade } }
    }

    const total = sellAmountPerTrade ? getTwapTotalAmount(sellAmountPerTrade, tradeCount) : undefined
    return {
      ...state,
      inputCurrencyAmount: total ?? null,
      inputCurrencyFiatAmount: total ? (sellFiatAmountPerTrade?.multiply(tradeCount) ?? null) : null,
      dca: { tradeCount, sellAmountPerTrade, sellFiatAmountPerTrade },
    }
  }, [isDca, state, tradeCount])
}
