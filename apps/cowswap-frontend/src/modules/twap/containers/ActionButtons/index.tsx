import { useAtomValue } from 'jotai'
import { ReactNode, useCallback, useMemo } from 'react'

import { useCowAnalytics } from '@cowprotocol/analytics'
import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { isSafeViaWcAtom, isSafeWalletAtom } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'

import { useConfirmTradeWithRwaCheck } from 'modules/trade'
import { TradeFormButtons, TradeFormValidation, useTradeFormButtonContext } from 'modules/tradeFormValidation'

import type { TradeType } from 'common/modules/tradeNavigation'

import { useAreWarningsAccepted } from '../../hooks/useAreWarningsAccepted'
import { useTwapWarningsContext } from '../../hooks/useTwapWarningsContext'
import { TwapFormState } from '../../pure/PrimaryActionButton/getTwapFormState'
import { PrimaryActionButton } from '../../pure/PrimaryActionButton/PrimaryActionButton.pure'

interface ActionButtonsProps {
  analyticsCategory: TradeType.TWAP | TradeType.DCA
  localFormValidation: TwapFormState | null
  primaryFormValidation: TradeFormValidation | null
  fallbackHandlerIsNotSet: boolean
}

export function ActionButtons({
  analyticsCategory,
  localFormValidation,
  primaryFormValidation,
  fallbackHandlerIsNotSet,
}: ActionButtonsProps): ReactNode {
  const { walletIsNotConnected } = useTwapWarningsContext()
  const cowAnalytics = useCowAnalytics()
  const isSafeWallet = useAtomValue(isSafeWalletAtom)
  const isSafeViaWc = useAtomValue(isSafeViaWcAtom) === true
  const { isTwapEoaEnabled } = useFeatureFlags()
  const isEoaTwap = !!isTwapEoaEnabled && !isSafeWallet && !isSafeViaWc

  // Analytics callback that fires only when trade confirmation is actually opened
  const onConfirmOpen = useCallback(() => {
    cowAnalytics.sendEvent({
      category: analyticsCategory,
      action: 'Conversion',
      label: `initiated|${fallbackHandlerIsNotSet ? 'no-handler' : 'handler-set'}`,
      isEoaTwap,
    })
  }, [analyticsCategory, cowAnalytics, fallbackHandlerIsNotSet, isEoaTwap])

  const hookParams = useMemo(() => ({ onConfirmOpen }), [onConfirmOpen])
  const { confirmTrade } = useConfirmTradeWithRwaCheck(hookParams)

  const areWarningsAccepted = useAreWarningsAccepted()

  const primaryActionContext = {
    confirmTrade,
  }

  const tradeFormButtonContext = useTradeFormButtonContext(t`TWAP order`, confirmTrade, true)

  // EOA TWAP handles EOA => Vault approvals in the multi-step flow, not via LegacyApproveButton, so we just pass `null`
  // in that case:
  const validation =
    isEoaTwap && primaryFormValidation === TradeFormValidation.ApproveRequired ? null : primaryFormValidation

  if (!tradeFormButtonContext) return null

  // Show local form validation errors only when wallet is connected
  const buttons =
    localFormValidation && !walletIsNotConnected ? (
      <PrimaryActionButton state={localFormValidation} context={primaryActionContext} />
    ) : (
      <TradeFormButtons
        confirmText={t`Review TWAP order`}
        validation={validation}
        context={tradeFormButtonContext}
        isDisabled={!areWarningsAccepted}
      />
    )

  return buttons
}
