import { useCallback } from 'react'

import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { UiOrderType } from '@cowprotocol/types'
import { useWalletInfo } from '@cowprotocol/wallet'
import { WidgetHookEvents } from '@cowprotocol/widget-lib'

import { PriceImpact } from 'legacy/hooks/usePriceImpact'

import { buildTradeWidgetHookPayload, BuildTradeWidgetHookPayloadParams, callWidgetHook } from 'modules/injectedWidget'
import { TradeConfirmActions, useTradeFlowAnalytics } from 'modules/trade'
import { solanaFlow, SolanaTradeFlowContext, useSolanaFlowOptions } from 'modules/tradeFlow'

import { useIsSafeApprovalBundle } from 'common/hooks/useIsSafeApprovalBundle'

import { useSafeBundleFlowContext } from './useSafeBundleFlowContext'
import { useSolanaTradeFlowContext } from './useSolanaTradeFlowContext'
import { useTradeFlowContext } from './useTradeFlowContext'
import { useTradeFlowParams } from './useTradeFlowParams'

import { safeBundleFlow } from '../services/safeBundleFlow'
import { tradeFlow } from '../services/tradeFlow'
import { SafeBundleFlowContext, TradeFlowContext } from '../services/types'
import { LimitOrdersSettingsState } from '../state/limitOrdersSettingsAtom'
import { calculateLimitOrdersDeadline } from '../utils/calculateLimitOrdersDeadline'
import { getApprovalAmount } from '../utils/getApprovalAmount.utils'
import { getIsApprovalBundleOrder } from '../utils/getIsApprovalBundleOrder.utils'

export function useLimitOrdersTradeCallback(
  priceImpact: PriceImpact,
  settingsState: LimitOrdersSettingsState,
  tradeConfirmActions: TradeConfirmActions,
): () => Promise<string | boolean | undefined> {
  const { chainId } = useWalletInfo()
  const isSolana = isSolanaChain(chainId)
  const tradeFlowParams = useTradeFlowParams(priceImpact, settingsState, tradeConfirmActions)
  const tradeContext = useTradeFlowContext()
  const solanaContext = useSolanaTradeFlowContext()
  const safeBundleFlowContext = useSafeBundleFlowContext(tradeContext, settingsState)
  const isBundleAvailable = useIsSafeApprovalBundle(getApprovalAmount(tradeContext), { allowUpgrade: false })
  const shouldUseSafeBundle = getIsApprovalBundleOrder({ tradeContext, isSolana, isBundleAvailable })
  const analytics = useTradeFlowAnalytics()
  const solanaFlowOptions = useSolanaFlowOptions()

  return useCallback(async (): Promise<string | true | undefined> => {
    const widgetHookPayloadParams = getTradeWidgetHookPayloadParams(
      solanaContext,
      tradeContext,
      settingsState,
      shouldUseSafeBundle ? safeBundleFlowContext : null,
    )

    if (!widgetHookPayloadParams) return undefined

    const isWidgetHookPassed = await callWidgetHook(
      WidgetHookEvents.ON_BEFORE_TRADE,
      buildTradeWidgetHookPayload(widgetHookPayloadParams),
    )

    if (!isWidgetHookPassed) return undefined

    // Solana flow
    if (isSolana && solanaContext) {
      const placed = await solanaFlow(solanaContext, analytics, solanaFlowOptions)
      return placed === true ? true : undefined
    }

    // Safe bundle flow
    if (shouldUseSafeBundle && safeBundleFlowContext) {
      return safeBundleFlow(safeBundleFlowContext, tradeFlowParams)
    }

    // Regular limit order flow
    if (tradeContext) {
      return tradeFlow(tradeContext, tradeFlowParams)
    }

    return undefined
  }, [
    settingsState,
    tradeFlowParams,
    isSolana,
    solanaContext,
    analytics,
    solanaFlowOptions,
    shouldUseSafeBundle,
    tradeContext,
    safeBundleFlowContext,
  ])
}

function getHookValidTo(
  { quoteState }: TradeFlowContext,
  settingsState: LimitOrdersSettingsState,
  bundleContext: SafeBundleFlowContext | null,
): number | undefined {
  if (!quoteState) return undefined

  return bundleContext ? bundleContext.getValidTo() : calculateLimitOrdersDeadline(settingsState, quoteState)
}

function getTradeWidgetHookPayloadParams(
  solanaContext: SolanaTradeFlowContext | null,
  tradeContext: TradeFlowContext | null,
  settingsState: LimitOrdersSettingsState,
  bundleContext: SafeBundleFlowContext | null,
): BuildTradeWidgetHookPayloadParams | undefined {
  if (solanaContext) {
    return {
      orderType: UiOrderType.LIMIT,
      inputAmount: solanaContext.context.inputAmount,
      outputAmount: solanaContext.context.outputAmount,
      recipient: solanaContext.context.receiver,
      orderKind: solanaContext.context.orderKind,
      chainId: solanaContext.context.chainId,
      validTo: solanaContext.context.validTo,
    }
  }

  if (tradeContext) {
    return {
      orderType: UiOrderType.LIMIT,
      inputAmount: tradeContext.postOrderParams.inputAmount,
      outputAmount: tradeContext.postOrderParams.outputAmount,
      recipient: tradeContext.postOrderParams.recipient,
      orderKind: tradeContext.postOrderParams.kind,
      chainId: tradeContext.chainId,
      validTo: getHookValidTo(tradeContext, settingsState, bundleContext),
    }
  }

  return undefined
}
