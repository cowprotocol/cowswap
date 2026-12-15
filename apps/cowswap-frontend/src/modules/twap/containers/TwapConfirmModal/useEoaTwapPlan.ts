import { useCallback, useMemo } from 'react'

import { isEvmChain } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'

import { useGetAmountToSignApprove } from 'modules/erc20Approve'
import { usePermitInfo } from 'modules/permit'
import { useFreezeWhileConfirming, useTradeConfirmActions } from 'modules/trade'

import { TradeType } from 'common/modules/tradeNavigation'

import { COMPOSABLE_COW_POLLER_ADDRESS } from '../../composable-cow-poller/composable-cow-poller.constants'
import { useEoaTwapFlowUpdater, useEoaTwapSigningStep } from '../../hooks/useEoaTwapSigningStep'
import { canUseEoaTwapPermit } from '../../services/twap/eoa/ensureEoaTwapSpenderAllowance'
import { EoaTwapSigningSteps } from '../../state/eoaTwapSigningStepAtom'
import {
  buildEoaTwapConfirmationPendingSteps,
  EoaTwapCurrentStepBadgeProps,
  EoaTwapCurrentStepButtonProps,
  getEoaTwapCurrentStepBadge,
  getEoaTwapCurrentStepButton,
} from '../../utils/buildEoaTwapConfirmationPendingSteps'
import { getEoaTwapPollerAmountToApprove, getTwapApprovalAmount } from '../../utils/getEoaTwapPollerAmountToApprove'

import type { TWAPOrder } from '../../types'

export interface TwapApprovalPreview {
  amount: CurrencyAmount<Currency> | null
  canUsePermit: boolean
}

interface UseEoaTwapPlanParams {
  inputToken: Currency | undefined
  inputSymbolLabel: string
  sellAmount: TWAPOrder['sellAmount'] | undefined
  isDca: boolean
}

interface UseEoaTwapPlanReturn {
  approval: TwapApprovalPreview
  badgeProps: EoaTwapCurrentStepBadgeProps | null
  buttonProps: EoaTwapCurrentStepButtonProps | null
  hasSigningPlan: boolean
  isEoaTwapSuccess: boolean
  onDismiss: () => void
  steps: ReturnType<typeof buildEoaTwapConfirmationPendingSteps>
}

export function useEoaTwapPlan({
  inputToken,
  inputSymbolLabel,
  sellAmount,
  isDca,
}: UseEoaTwapPlanParams): UseEoaTwapPlanReturn {
  const eoaTwapSigningStep = useEoaTwapSigningStep()
  const { chainId } = useWalletInfo()
  const tradeConfirmActions = useTradeConfirmActions()
  const updateEoaTwapFlow = useEoaTwapFlowUpdater()
  const approval = useApprovalPreview({ inputToken, sellAmount, isDca }, chainId)
  const amountToApprove = approval.amount

  const steps = useMemo(() => {
    return eoaTwapSigningStep
      ? buildEoaTwapConfirmationPendingSteps({
          chainId,
          signingStep: eoaTwapSigningStep,
          isDca,
          token: inputToken,
          amountToApprove,
        })
      : null
  }, [amountToApprove, chainId, eoaTwapSigningStep, inputToken, isDca])

  const { badgeProps, buttonProps } = useMemo(() => {
    const currentStep = eoaTwapSigningStep?.step
    const currentOrderStepStatus = steps?.find((step) => step.id === currentStep)?.status

    if (currentStep === EoaTwapSigningSteps.Success && isDca) {
      return { badgeProps: getEoaTwapCurrentStepBadge(currentStep, 'success'), buttonProps: null }
    }

    if (!currentStep || !currentOrderStepStatus) {
      return {
        badgeProps: null,
        buttonProps: null,
      }
    }

    return {
      badgeProps: getEoaTwapCurrentStepBadge(currentStep, currentOrderStepStatus),
      buttonProps: getEoaTwapCurrentStepButton(
        currentStep,
        currentOrderStepStatus,
        inputSymbolLabel,
        amountToApprove,
        isDca,
      ),
    }
  }, [amountToApprove, steps, eoaTwapSigningStep, inputSymbolLabel, isDca])

  const onDismiss = useCallback(() => {
    updateEoaTwapFlow(null)
    tradeConfirmActions.onDismiss()
  }, [updateEoaTwapFlow, tradeConfirmActions])

  const hasSigningPlan = !!eoaTwapSigningStep
  const isEoaTwapSuccess = eoaTwapSigningStep?.step === EoaTwapSigningSteps.Success

  return {
    approval,
    badgeProps,
    buttonProps,
    hasSigningPlan,
    isEoaTwapSuccess,
    onDismiss,
    steps,
  }
}

function useApprovalPreview(
  { inputToken, sellAmount, isDca }: Omit<UseEoaTwapPlanParams, 'inputSymbolLabel'>,
  chainId: ReturnType<typeof useWalletInfo>['chainId'],
): TwapApprovalPreview {
  const amountToSignApprove = useGetAmountToSignApprove()

  // ADVANCED_ORDERS disables permit for the trade spender; look up the poller as SWAP + custom spender.
  const pollerAddress = chainId && isEvmChain(chainId) ? COMPOSABLE_COW_POLLER_ADDRESS[chainId] : undefined
  const pollerPermitInfo = usePermitInfo(inputToken ?? sellAmount?.currency, TradeType.SWAP, pollerAddress)

  const pollerAmountToApprove = useMemo(() => {
    if (!sellAmount) return amountToSignApprove

    const normalized = getEoaTwapPollerAmountToApprove({
      amountToApprove: getTwapApprovalAmount(amountToSignApprove?.quotient, isDca ? sellAmount.quotient : undefined),
      sellAmount: BigInt(sellAmount.quotient.toString()),
      isDaiLikePermit: !isDca && pollerPermitInfo?.type === 'dai-like',
    })

    return CurrencyAmount.fromRawAmount(sellAmount.currency, normalized)
  }, [amountToSignApprove, pollerPermitInfo?.type, isDca, sellAmount])

  return useFreezeWhileConfirming({
    amount: pollerAmountToApprove,
    canUsePermit: !!pollerAmountToApprove && canUseEoaTwapPermit(pollerPermitInfo, pollerAmountToApprove.quotient),
  })
}
