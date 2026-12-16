import { useAtomValue, useSetAtom } from 'jotai'

import { ExtendedTradeRawState } from 'modules/trade'

import { TradeType, useTradeTypeInfoFromUrl } from 'common/modules/tradeNavigation'

import {
  advancedOrdersAtom,
  dcaOrdersAtom,
  updateAdvancedOrdersAtom,
  updateDcaOrdersAtom,
} from '../state/advancedOrdersAtom'

export function useAdvancedOrdersRawState(tradeType?: TradeType): ExtendedTradeRawState {
  const routeTradeType = useTradeTypeInfoFromUrl()?.tradeType
  return useAtomValue((tradeType ?? routeTradeType) === TradeType.DCA ? dcaOrdersAtom : advancedOrdersAtom)
}

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function useUpdateAdvancedOrdersRawState() {
  const isDca = useTradeTypeInfoFromUrl()?.tradeType === TradeType.DCA
  return useSetAtom(isDca ? updateDcaOrdersAtom : updateAdvancedOrdersAtom)
}
