import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { Percent } from '@cowprotocol/currency'

import { useBuildTradeDerivedState } from 'modules/trade/hooks/useBuildTradeDerivedState'

import { TradeType } from 'common/modules/tradeNavigation'

import {
  advancedOrdersAtom,
  dcaOrdersAtom,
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
  const isDca = tradeType === TradeType.DCA
  const activeAtom = isDca ? dcaOrdersAtom : advancedOrdersAtom
  const rawState = useAtomValue(activeAtom)
  const derivedState = useBuildTradeDerivedState(activeAtom, false)
  const dcaUnlocked = useAtomValue(dcaUnlockedAtom)
  const isUnlocked = (isDca ? dcaUnlocked : rawState.isUnlocked) || isInjectedWidget()

  return useMemo(() => {
    return { ...derivedState, isUnlocked, slippage, tradeType }
  }, [derivedState, isUnlocked, slippage, tradeType])
}
