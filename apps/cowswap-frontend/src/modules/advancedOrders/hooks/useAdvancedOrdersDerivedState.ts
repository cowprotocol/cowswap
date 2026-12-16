import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { Percent } from '@cowprotocol/currency'

import { useBuildTradeDerivedState } from 'modules/trade/hooks/useBuildTradeDerivedState'

import { TradeType } from 'common/modules/tradeNavigation'

import {
  advancedOrdersAtom,
  dcaUnlockedAtom,
  AdvancedOrdersDerivedState,
  advancedOrdersDerivedStateAtom,
} from '../state/advancedOrdersAtom'

export function useAdvancedOrdersDerivedState(): AdvancedOrdersDerivedState {
  return useAtomValue(advancedOrdersDerivedStateAtom)
}

export function useAdvancedOrdersDerivedStateToFill(
  slippage: Percent,
  tradeType: TradeType.TWAP | TradeType.DCA,
): AdvancedOrdersDerivedState {
  const rawState = useAtomValue(advancedOrdersAtom)

  const derivedState = useBuildTradeDerivedState(advancedOrdersAtom, false)
  const dcaUnlocked = useAtomValue(dcaUnlockedAtom)
  const twapUnlocked = rawState.isUnlocked
  const isUnlocked = (tradeType === TradeType.DCA ? dcaUnlocked : twapUnlocked) || isInjectedWidget()

  return useMemo(() => {
    return { ...derivedState, isUnlocked, slippage, tradeType }
  }, [derivedState, isUnlocked, slippage, tradeType])
}
