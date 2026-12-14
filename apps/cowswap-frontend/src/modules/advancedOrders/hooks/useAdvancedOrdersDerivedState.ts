import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { Percent } from '@cowprotocol/currency'

import { useBuildTradeDerivedState } from 'modules/trade'

import { TradeType } from 'common/modules/tradeNavigation'

import { useAdvancedOrderMode } from './useAdvancedOrderMode'

import {
  advancedOrdersAtom,
  dcaOrdersAtom,
  AdvancedOrdersDerivedState,
  advancedOrdersDerivedStateAtom,
} from '../state/advancedOrdersAtom'

export function useAdvancedOrdersDerivedState(): AdvancedOrdersDerivedState {
  return useAtomValue(advancedOrdersDerivedStateAtom)
}

export function useAdvancedOrdersDerivedStateToFill(slippage: Percent): AdvancedOrdersDerivedState {
  const mode = useAdvancedOrderMode()
  const activeAtom = mode === 'dca' ? dcaOrdersAtom : advancedOrdersAtom
  const rawState = useAtomValue(activeAtom)

  const derivedState = useBuildTradeDerivedState(activeAtom, false)
  const isUnlocked = rawState.isUnlocked || isInjectedWidget()

  return useMemo(() => {
    return { ...derivedState, isUnlocked, slippage, tradeType: TradeType.ADVANCED_ORDERS }
  }, [derivedState, isUnlocked, slippage])
}
