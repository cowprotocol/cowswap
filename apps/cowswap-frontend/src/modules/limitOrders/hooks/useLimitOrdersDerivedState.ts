import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { isSellOrder } from '@cowprotocol/common-utils'

import { captchaCanQuoteAtom } from 'entities/captcha'
import { useInjectedWidgetParams } from 'entities/injectedWidget'

import {
  DEFAULT_LIMIT_DERIVED_STATE,
  LimitOrdersDerivedState,
  limitOrdersDerivedStateAtom,
  limitOrdersRawStateAtom,
} from 'modules/limitOrders/state/limitOrdersRawStateAtom'
import { useBuildTradeDerivedState } from 'modules/trade/hooks/useBuildTradeDerivedState'

import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'
import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'
import { TradeType } from 'common/modules/tradeNavigation'

import { useIsWidgetUnlocked } from './useIsWidgetUnlocked'

import { LIMIT_ORDER_SLIPPAGE } from '../const/trade'

export function useLimitOrdersDerivedState(): LimitOrdersDerivedState {
  return useAtomValue(limitOrdersDerivedStateAtom)
}

export function useLimitOrdersDerivedStateToFill(): LimitOrdersDerivedState {
  const canQuote = useAtomValue(captchaCanQuoteAtom)
  const isProviderNetworkUnsupported = useIsProviderNetworkUnsupported()
  const isProviderNetworkDeprecated = useIsProviderNetworkDeprecated()
  const { lockChainId } = useInjectedWidgetParams()
  const isUnlocked = useIsWidgetUnlocked()
  const derivedState = useBuildTradeDerivedState(limitOrdersRawStateAtom, false)

  return useMemo(() => {
    if ((isProviderNetworkUnsupported && !lockChainId) || isProviderNetworkDeprecated)
      return DEFAULT_LIMIT_DERIVED_STATE

    const gatedAmounts = canQuote
      ? {}
      : isSellOrder(derivedState.orderKind)
        ? { outputCurrencyAmount: null, outputCurrencyFiatAmount: null }
        : { inputCurrencyAmount: null, inputCurrencyFiatAmount: null }

    return {
      ...derivedState,
      ...gatedAmounts,
      isUnlocked,
      slippage: LIMIT_ORDER_SLIPPAGE,
      tradeType: TradeType.LIMIT_ORDER,
    }
  }, [canQuote, derivedState, isUnlocked, isProviderNetworkUnsupported, lockChainId, isProviderNetworkDeprecated])
}
