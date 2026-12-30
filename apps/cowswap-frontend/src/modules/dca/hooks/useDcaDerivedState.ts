import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import type { AdvancedOrdersDerivedState } from 'modules/advancedOrders'

import { dcaNumOfPartsAtom } from '../state/dcaTiming.atoms'
import { getDcaDerivedState } from '../utils/dcaDerivedState.utils'

export function useDcaDerivedState(state: AdvancedOrdersDerivedState, isDca: boolean): AdvancedOrdersDerivedState {
  const numOfParts = useAtomValue(dcaNumOfPartsAtom)
  return useMemo(() => (isDca ? getDcaDerivedState(state, numOfParts) : state), [isDca, state, numOfParts])
}
