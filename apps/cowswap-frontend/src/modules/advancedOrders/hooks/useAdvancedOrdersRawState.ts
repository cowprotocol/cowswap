import { useAtomValue, useSetAtom } from 'jotai'

import { ExtendedTradeRawState } from 'modules/trade'

import { useAdvancedOrderMode } from './useAdvancedOrderMode'

import {
  advancedOrdersAtom,
  dcaOrdersAtom,
  updateAdvancedOrdersAtom,
  updateDcaOrdersAtom,
} from '../state/advancedOrdersAtom'

export function useAdvancedOrdersRawState(): ExtendedTradeRawState {
  const mode = useAdvancedOrderMode()
  return useAtomValue(mode === 'dca' ? dcaOrdersAtom : advancedOrdersAtom)
}

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function useUpdateAdvancedOrdersRawState() {
  const mode = useAdvancedOrderMode()
  return useSetAtom(mode === 'dca' ? updateDcaOrdersAtom : updateAdvancedOrdersAtom)
}
