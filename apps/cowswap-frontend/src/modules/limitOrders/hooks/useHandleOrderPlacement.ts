import { useSetAtom, useStore } from 'jotai'
import { useCallback } from 'react'

import { useCowAnalytics } from '@cowprotocol/analytics'
import { normalizeError } from '@cowprotocol/common-utils'
import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { isSupportedPermitInfo } from '@cowprotocol/permit-utils'
import { useIsTxBundlingSupported, useWalletInfo } from '@cowprotocol/wallet'

import { PriceImpact } from 'legacy/hooks/usePriceImpact'

import { useUpdateLimitOrdersRawState } from 'modules/limitOrders/hooks/useLimitOrdersRawState'
import { useSolanaTradeFlowContext } from 'modules/limitOrders/hooks/useSolanaTradeFlowContext'
import { useTradeFlowContext } from 'modules/limitOrders/hooks/useTradeFlowContext'
import { PriceImpactDeclineError, TradeFlowContext, WidgetHookDeclineError } from 'modules/limitOrders/services/types'
import { LimitOrdersSettingsState } from 'modules/limitOrders/state/limitOrdersSettingsAtom'
import { partiallyFillableOverrideAtom } from 'modules/limitOrders/state/partiallyFillableOverride'
import { placedOrderHighlightAtom, useNavigateToOrdersTableTab, useRevealOrderInOrdersTable } from 'modules/ordersTable'
import { useCloseReceiptModal } from 'modules/ordersTable/containers/OrdersReceiptModal/OrdersReceiptModal.hooks'
import { tradeConfirmStateAtom } from 'modules/trade'
import { TradeConfirmActions } from 'modules/trade/hooks/useTradeConfirmActions'
import { useAlternativeOrder, useHideAlternativeOrderModal } from 'modules/trade/state/alternativeOrder'

import { OperatorError } from 'api/cowProtocol/errors/OperatorError'
import { CowSwapAnalyticsCategory } from 'common/analytics/types'
import { useIsSafeApprovalBundle } from 'common/hooks/useIsSafeApprovalBundle'
import { getSwapErrorMessage } from 'common/utils/getSwapErrorMessage'

import { useGetPlacedOrderTab } from './useGetPlacedOrderTab'
import { useLimitOrdersTradeCallback } from './useLimitOrdersTradeCallback'

import { getApprovalAmount } from '../utils/getApprovalAmount.utils'

export interface UseHandleOrderPlacementResult {
  callback: () => Promise<void>
  isTradeContextReady: boolean
  isSafeApprovalBundle: boolean
}

export function useHandleOrderPlacement(
  priceImpact: PriceImpact,
  settingsState: LimitOrdersSettingsState,
  tradeConfirmActions: TradeConfirmActions,
): UseHandleOrderPlacementResult {
  const { chainId } = useWalletInfo()
  const isSolana = isSolanaChain(chainId)
  const tradeContext = useTradeFlowContext()
  const solanaContext = useSolanaTradeFlowContext()
  const updateLimitOrdersState = useUpdateLimitOrdersRawState()
  const hideAlternativeOrderModal = useHideAlternativeOrderModal()
  const { isEdit: isAlternativeOrderEdit } = useAlternativeOrder() || {}
  const closeReceiptModal = useCloseReceiptModal()
  const revealOrderInOrdersTable = useRevealOrderInOrdersTable()
  const navigateToOrdersTableTab = useNavigateToOrdersTableTab()
  const setPlacedOrderHighlight = useSetAtom(placedOrderHighlightAtom)
  const store = useStore()
  const setPartiallyFillableOverride = useSetAtom(partiallyFillableOverrideAtom)
  const { isSafeApprovalBundle, isBundlingKnown } = useApprovalBundle(tradeContext, isSolana)
  const alternativeModalAnalytics = useAlternativeModalAnalytics()
  const getPlacedOrderTab = useGetPlacedOrderTab(isSafeApprovalBundle)

  const isTradeContextReady = isSolana ? !!solanaContext : !!tradeContext && isBundlingKnown

  const tradeFn = useLimitOrdersTradeCallback(priceImpact, settingsState, tradeConfirmActions)

  const callback = useCallback(() => {
    const sessionId = store.get(tradeConfirmStateAtom).sessionId
    return tradeFn()
      .then(async (orderHash) => {
        if (!orderHash || sessionId !== store.get(tradeConfirmStateAtom).sessionId) return

        // solanaFlow already called tradeConfirmActions.onSuccess with the real order id itself.
        if (typeof orderHash === 'string') {
          tradeConfirmActions.onSuccess(orderHash)
        }

        updateLimitOrdersState({ recipient: null })
        // Reset override after successful order placement
        setPartiallyFillableOverride(undefined)
        // Reset alternative mode if any
        hideAlternativeOrderModal()
        // Close receipt modal
        closeReceiptModal()

        const orderId = typeof orderHash === 'string' ? orderHash : store.get(tradeConfirmStateAtom).transactionHash
        const ordersTableTab = getPlacedOrderTab(orderId)
        setPlacedOrderHighlight({ orderId, tabId: ordersTableTab })

        if (orderId) {
          revealOrderInOrdersTable(orderId, ordersTableTab)
        } else {
          navigateToOrdersTableTab(ordersTableTab)
        }

        // Analytics event to track alternative modal usage, only if was using alternative modal
        if (isAlternativeOrderEdit !== undefined) {
          alternativeModalAnalytics(isAlternativeOrderEdit)
        }
      })
      .catch((err: unknown) => {
        const error = normalizeError(err)
        if (sessionId !== store.get(tradeConfirmStateAtom).sessionId || error instanceof PriceImpactDeclineError) return
        if (error instanceof WidgetHookDeclineError) {
          tradeConfirmActions.onDismiss()
          return
        }

        if (error instanceof OperatorError) {
          tradeConfirmActions.onError(error.message || error.description)
        } else {
          tradeConfirmActions.onError(getSwapErrorMessage(error, chainId))
        }
      })
  }, [
    tradeFn,
    tradeConfirmActions,
    updateLimitOrdersState,
    setPartiallyFillableOverride,
    isAlternativeOrderEdit,
    revealOrderInOrdersTable,
    navigateToOrdersTableTab,
    setPlacedOrderHighlight,
    store,
    getPlacedOrderTab,
    closeReceiptModal,
    hideAlternativeOrderModal,
    alternativeModalAnalytics,
    chainId,
  ])

  return { callback, isTradeContextReady, isSafeApprovalBundle }
}

function useAlternativeModalAnalytics(): (wasPlaced: boolean) => void {
  const analytics = useCowAnalytics()

  return useCallback(
    (wasPlaced: boolean) => {
      analytics.sendEvent({
        category: CowSwapAnalyticsCategory.TRADE,
        action: 'alternative_modal_completion',
        label: wasPlaced ? 'placed' : 'not-placed',
      })
    },
    [analytics],
  )
}

function useApprovalBundle(
  tradeContext: TradeFlowContext | null,
  isSolana: boolean,
): { isSafeApprovalBundle: boolean; isBundlingKnown: boolean } {
  const isBundlingSupported = useIsTxBundlingSupported({ allowUpgrade: false })
  const isSafeBundle = useIsSafeApprovalBundle(getApprovalAmount(tradeContext), { allowUpgrade: false })
  const canUsePermit = Boolean(tradeContext?.allowsOffchainSigning && isSupportedPermitInfo(tradeContext.permitInfo))

  return {
    isSafeApprovalBundle: !isSolana && isSafeBundle && !canUsePermit,
    isBundlingKnown: isBundlingSupported !== null,
  }
}
