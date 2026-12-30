import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import type { AdvancedOrdersDerivedState } from 'modules/advancedOrders'

import { dcaTradeCountAtom } from '../state/dcaTiming.atoms'
import { getDcaDerivedState } from '../utils/dcaDerivedState.utils'

export function useDcaDerivedState(state: AdvancedOrdersDerivedState, isDca: boolean): AdvancedOrdersDerivedState {
  const tradeCount = useAtomValue(dcaTradeCountAtom)
  return useMemo(() => (isDca ? getDcaDerivedState(state, tradeCount) : state), [isDca, state, tradeCount])
}
