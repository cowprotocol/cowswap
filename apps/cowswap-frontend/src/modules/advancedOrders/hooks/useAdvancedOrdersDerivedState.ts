import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { Percent } from '@cowprotocol/currency'

import { twapVariantAtom } from 'modules/trade'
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

export function useAdvancedOrdersDerivedStateToFill(slippage: Percent): AdvancedOrdersDerivedState {
  const rawState = useAtomValue(advancedOrdersAtom)

  const derivedState = useBuildTradeDerivedState(advancedOrdersAtom, false)
  const isDca = useAtomValue(twapVariantAtom) === 'dca'
  const dcaUnlocked = useAtomValue(dcaUnlockedAtom)
  const twapUnlocked = rawState.isUnlocked
  const isUnlocked = (isDca ? dcaUnlocked : twapUnlocked) || isInjectedWidget()

  return useMemo(() => {
    return { ...derivedState, isUnlocked, slippage, tradeType: TradeType.ADVANCED_ORDERS }
  }, [derivedState, isUnlocked, slippage])
}
