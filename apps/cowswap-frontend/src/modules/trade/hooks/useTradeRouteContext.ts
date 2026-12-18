import { useEffect, useMemo, useRef } from 'react'

import { tryParseFractionalAmount } from '@cowprotocol/common-utils'
import { useWalletInfo } from '@cowprotocol/wallet'

import { TradeType } from 'common/modules/tradeNavigation'

import { useDerivedTradeState } from './useDerivedTradeState'
import { useTradeState } from './useTradeState'

import { TradeUrlParams } from '../../../common/modules/tradeNavigation'
import { getDefaultTradeRawState, type ExtendedTradeRawState, type TradeDerivedState } from '../types'

export function useTradeRouteContext(): TradeUrlParams {
  const { chainId: walletChainId } = useWalletInfo()
  const { state } = useTradeState()
  const derivedState = useDerivedTradeState()
  const prevContextRef = useRef<TradeUrlParams>(undefined)

  const { orderKind } = derivedState || {}
  const hasState = !!state
  const sourceChainId = state?.chainId || walletChainId
  const { inputCurrencyId, outputCurrencyId, targetChainId } = state || getDefaultTradeRawState(sourceChainId)

  // eslint-disable-next-line react-hooks/refs
  const prevContext = prevContextRef.current

  const [inputCurrencyAmountStr, outputCurrencyAmountStr] = getRouteAmounts(state, derivedState)

  const context: TradeUrlParams = useMemo(
    () => ({
      inputCurrencyId: inputCurrencyId || undefined,
      outputCurrencyId: outputCurrencyId || undefined,
      inputCurrencyAmount: inputCurrencyAmountStr,
      outputCurrencyAmount: outputCurrencyAmountStr,
      chainId: sourceChainId.toString(),
      targetChainId: targetChainId?.toString(),
      orderKind,
    }),
    [
      orderKind,
      inputCurrencyId,
      outputCurrencyId,
      sourceChainId,
      targetChainId,
      inputCurrencyAmountStr,
      outputCurrencyAmountStr,
    ],
  )

  useEffect(() => {
    prevContextRef.current = hasState ? context : undefined
  }, [hasState, context])

  /**
   * If there is no state, it means that current page is not a trade widget page. For example: account page.
   * In this case, we should take the previous context to keep the trade widget state.
   */
  return !state && prevContext ? prevContext : context
}

function getRouteAmounts(
  state: ExtendedTradeRawState | undefined,
  derivedState: TradeDerivedState | null,
): [string | undefined, string | undefined] {
  if (!derivedState) return [undefined, undefined]

  if (derivedState.tradeType === TradeType.DCA) {
    const sellAmountPerTrade = tryParseFractionalAmount(derivedState.inputCurrency, state?.inputCurrencyAmount ?? null)
    return [sellAmountPerTrade?.toExact(), undefined]
  }

  return [derivedState.inputCurrencyAmount?.toExact(), derivedState.outputCurrencyAmount?.toExact()]
}
