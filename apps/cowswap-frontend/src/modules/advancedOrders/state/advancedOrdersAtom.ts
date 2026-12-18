import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { getJotaiIsolatedStorage } from '@cowprotocol/core'
import { OrderKind, SupportedChainId } from '@cowprotocol/cow-sdk'

import { DEFAULT_TRADE_DERIVED_STATE, TradeDerivedState } from 'modules/trade/types/TradeDerivedState'
import { ExtendedTradeRawState, getDefaultTradeRawState } from 'modules/trade/types/TradeRawState'

import type { TradeType } from 'common/modules/tradeNavigation'

export interface AdvancedOrdersDerivedState extends TradeDerivedState {
  readonly tradeType: TradeType.TWAP | TradeType.DCA | null
  readonly isUnlocked: boolean
  readonly dca?: {
    tradeCount: number
    sellAmountPerTrade: TradeDerivedState['inputCurrencyAmount']
    sellFiatAmountPerTrade: TradeDerivedState['inputCurrencyFiatAmount']
  }
}

export interface AdvancedOrdersRawState extends ExtendedTradeRawState {
  readonly isUnlocked: boolean
}

export function getDefaultAdvancedOrdersState(chainId: SupportedChainId | null): AdvancedOrdersRawState {
  return {
    ...getDefaultTradeRawState(chainId),
    inputCurrencyAmount: null,
    outputCurrencyAmount: null,
    orderKind: OrderKind.SELL,
    isUnlocked: false,
  }
}

export const dcaUnlockedAtom = atomWithStorage('dca-unlocked:v1', false, getJotaiIsolatedStorage<boolean>(), {
  getOnInit: true,
})

export const advancedOrdersAtom = atomWithStorage<AdvancedOrdersRawState>(
  'advanced-orders-atom:v1',
  getDefaultAdvancedOrdersState(null),
  getJotaiIsolatedStorage(),
)

export const dcaOrdersAtom = atom(getDefaultAdvancedOrdersState(null))

export const updateDcaOrdersAtom = atom(null, (_get, set, update: Partial<AdvancedOrdersRawState>) => {
  set(dcaOrdersAtom, (previous) => ({ ...previous, ...update }))
})

export const updateAdvancedOrdersAtom = atom(null, (get, set, nextState: Partial<AdvancedOrdersRawState>) => {
  set(advancedOrdersAtom, () => {
    const prevState = get(advancedOrdersAtom)

    return { ...prevState, ...nextState }
  })
})

export const advancedOrdersDerivedStateAtom = atom<AdvancedOrdersDerivedState>({
  ...DEFAULT_TRADE_DERIVED_STATE,
  tradeType: null,
  isUnlocked: true,
})
