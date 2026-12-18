import { useCallback, useMemo } from 'react'

import { maxUint256 } from 'viem'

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
import { getEoaTwapPollerAmountToApprove } from '../../utils/getEoaTwapPollerAmountToApprove'

export interface TwapApprovalPreview {
  amount: CurrencyAmount<Currency> | null
  canUsePermit: boolean
  pollerAddress: string | undefined
}

interface UseEoaTwapPlanParams {
  isDca: boolean
  inputToken: Currency | undefined
  inputSymbolLabel: string
  sellAmount?: CurrencyAmount<Currency>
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
  isDca,
  inputToken,
  inputSymbolLabel,
  sellAmount,
}: UseEoaTwapPlanParams): UseEoaTwapPlanReturn {
  const eoaTwapSigningStep = useEoaTwapSigningStep()
  const { chainId } = useWalletInfo()
  const tradeConfirmActions = useTradeConfirmActions()
  const updateEoaTwapFlow = useEoaTwapFlowUpdater()
  const amountToSignApprove = useGetAmountToSignApprove()

  // ADVANCED_ORDERS disables permit for the trade spender; look up the poller as SWAP + custom spender.
  const pollerAddress = chainId && isEvmChain(chainId) ? COMPOSABLE_COW_POLLER_ADDRESS[chainId] : undefined
  const pollerPermitInfo = usePermitInfo(inputToken ?? sellAmount?.currency, TradeType.SWAP, pollerAddress)

  // `useGetAmountToSignApprove` is vault-relayer oriented (0 when that spender is already covered, null when the
  // form is not ready). Stepper labels must match the poller wallet request instead: same zero→sell and Dai-like
  // unlimited normalization as `useCreateTwapOrder`.
  const amountToApproveRaw = amountToSignApprove?.quotient ?? maxUint256
  const pollerAmountToApprove = useMemo(() => {
    if (!sellAmount) return amountToSignApprove

    const normalized = getEoaTwapPollerAmountToApprove({
      amountToApprove: amountToApproveRaw,
      sellAmount: BigInt(sellAmount.quotient.toString()),
      isDaiLikePermit: pollerPermitInfo?.type === 'dai-like',
    })

    return CurrencyAmount.fromRawAmount(sellAmount.currency, normalized.toString())
  }, [amountToApproveRaw, amountToSignApprove, pollerPermitInfo?.type, sellAmount])

  const amountToApprove = useFreezeWhileConfirming(pollerAmountToApprove)

  const steps = useMemo(() => {
    return eoaTwapSigningStep
      ? buildEoaTwapConfirmationPendingSteps({
          isDca,
          chainId,
          signingStep: eoaTwapSigningStep,
          token: inputToken,
          amountToApprove,
        })
      : null
  }, [amountToApprove, chainId, eoaTwapSigningStep, inputToken, isDca])

  const { badgeProps, buttonProps } = useMemo(() => {
    const currentStep = eoaTwapSigningStep?.step
    const currentOrderStepStatus =
      isDca && currentStep === EoaTwapSigningSteps.Success
        ? 'success'
        : steps?.find((step) => step.id === currentStep)?.status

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
    approval: {
      amount: amountToApprove,
      canUsePermit: !!amountToApprove && canUseEoaTwapPermit(pollerPermitInfo, amountToApprove.quotient),
      pollerAddress,
    },
    badgeProps,
    buttonProps,
    hasSigningPlan,
    isEoaTwapSuccess,
    onDismiss,
    steps,
  }
}
