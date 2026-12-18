import { Fragment, ReactNode } from 'react'

import type { Hex } from 'viem'

import { ExplorerDataType, getExplorerLink } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { BadgeType, LongLoadText, TokenAmount, TokenSymbol } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'

import { isMaxAmountToApprove } from 'modules/erc20Approve'
import { OrderStep, OrderStepStatus } from 'modules/trade'

import { ThreeDots } from 'common/pure/ThreeDots/ThreeDots.pure'

import { TwapOrderStepTokenInfo, TwapNetworkExplorerLink } from '../containers/TwapConfirmModal/TwapConfirmModal.styled'
import { EoaTwapSigningPhase, EoaTwapSigningStepState, EoaTwapSigningSteps } from '../state/eoaTwapSigningStepAtom'

export const EOA_TWAP_WALLET_ACTIONS_COMPLETE_STEP_ID = 'WalletActionsComplete'

const ACTIVATION_STEPS = new Set<EoaTwapSigningSteps>([
  EoaTwapSigningSteps.SubmitTwap,
  EoaTwapSigningSteps.SubmitTwapSlow,
])

const TOKEN_WALLET_ACTION_STEPS = new Set<EoaTwapSigningSteps>([
  EoaTwapSigningSteps.ZeroApprovePoller,
  EoaTwapSigningSteps.ApprovePoller,
  EoaTwapSigningSteps.PermitPoller,
])

export interface BuildEoaTwapConfirmationPendingStepsParams {
  isDca?: boolean
  chainId?: SupportedChainId
  signingStep: EoaTwapSigningStepState
  token?: Currency
  amountToApprove?: CurrencyAmount<Currency> | null
}

export interface EoaTwapCurrentStepBadgeProps {
  children: ReactNode
  type?: BadgeType
}

export interface EoaTwapCurrentStepButtonProps {
  children: ReactNode
  disabled: boolean
}

export interface EoaTwapStepDescriptionOptions {
  isDca?: boolean
  chainId?: SupportedChainId
  completedStepTxHashes?: Partial<Record<EoaTwapSigningSteps, Hex>>
  amountToApprove?: CurrencyAmount<Currency> | null
}

interface BuildEoaTwapWalletActionsCompleteDescriptionParams {
  isDca?: boolean
  walletActionSteps: EoaTwapSigningSteps[]
  completedStepTxHashes: Partial<Record<EoaTwapSigningSteps, Hex>> | undefined
  token: Currency | undefined
  chainId: SupportedChainId | undefined
  amountToApprove: CurrencyAmount<Currency> | null | undefined
}

interface BuildEoaTwapWalletActionSummaryLineParams {
  isDca?: boolean
  step: EoaTwapSigningSteps
  symbol: string | undefined
  chainId: SupportedChainId | undefined
  completedStepTxHashes: Partial<Record<EoaTwapSigningSteps, Hex>> | undefined
  amountToApprove: CurrencyAmount<Currency> | null | undefined
}

interface EoaTwapWalletActionOutcome {
  label: string
  hasTxLink: boolean
}

interface GetEoaTwapApprovalAmountLabelParams {
  action: 'approve' | 'permit'
  symbol: string | undefined
  amountToApprove: CurrencyAmount<Currency> | null | undefined
}

export function buildEoaTwapConfirmationPendingSteps({
  isDca,
  chainId,
  signingStep,
  token,
  amountToApprove,
}: BuildEoaTwapConfirmationPendingStepsParams): OrderStep[] | null {
  const currentIndex = signingStep.plan.indexOf(signingStep.step)

  // Success is a terminal UI state and is intentionally omitted from the plan, so we just return null:
  if (currentIndex === -1) {
    return null
  }

  if (ACTIVATION_STEPS.has(signingStep.step)) {
    const walletActionSteps = signingStep.plan.filter((step) => !ACTIVATION_STEPS.has(step))
    const activationStatus = getEoaTwapActivationStepStatus(signingStep)

    return [
      {
        id: EOA_TWAP_WALLET_ACTIONS_COMPLETE_STEP_ID,
        label: t`Wallet actions complete`,
        description: buildEoaTwapWalletActionsCompleteDescription({
          walletActionSteps,
          isDca,
          completedStepTxHashes: signingStep.completedStepTxHashes,
          token,
          chainId,
          amountToApprove,
        }),
        status: 'success',
      },
      {
        id: signingStep.step,
        label: getEoaTwapStepLabel(signingStep.step, undefined, undefined, isDca),
        description: getEoaTwapStepDescription(signingStep.step, activationStatus, token, { isDca }),
        status: activationStatus,
      },
    ]
  }

  return signingStep.plan.map((step, index) => {
    const symbol = token?.symbol
    const label = getEoaTwapStepLabel(step, symbol, amountToApprove, isDca)

    let status: OrderStepStatus

    if (index < currentIndex || (index === currentIndex && signingStep.phase === EoaTwapSigningPhase.Confirmed)) {
      status = 'success'
    } else if (index === currentIndex) {
      status = signingStep.phase == EoaTwapSigningPhase.WaitingForTx ? 'loading' : 'active'
    } else {
      status = 'upcoming'
    }

    const description = getEoaTwapStepDescription(step, status, token, {
      isDca,
      chainId,
      completedStepTxHashes: signingStep.completedStepTxHashes,
      amountToApprove,
    })

    return {
      id: step,
      label,
      description,
      status,
    }
  })
}

export function getEoaTwapApprovalAmountLabel({
  action,
  symbol,
  amountToApprove,
}: GetEoaTwapApprovalAmountLabelParams): ReactNode {
  if (amountToApprove && !isMaxAmountToApprove(amountToApprove)) {
    return action === 'approve' ? (
      <Trans>
        Approve <TokenAmount amount={amountToApprove} /> <TokenSymbol token={amountToApprove.currency} />
      </Trans>
    ) : (
      <Trans>
        Permit <TokenAmount amount={amountToApprove} /> <TokenSymbol token={amountToApprove.currency} />
      </Trans>
    )
  }

  if (amountToApprove && isMaxAmountToApprove(amountToApprove)) {
    if (action === 'approve') {
      return symbol ? t`Approve ${symbol} (unlimited)` : t`Approve token (unlimited)`
    }

    return symbol ? t`Permit ${symbol} (unlimited)` : t`Permit token (unlimited)`
  }

  if (action === 'approve') {
    return symbol ? t`Approve ${symbol}` : t`Approve token`
  }

  return symbol ? t`Permit ${symbol}` : t`Permit token`
}

export function getEoaTwapCurrentStepBadge(
  step: EoaTwapSigningSteps,
  status: OrderStepStatus,
): EoaTwapCurrentStepBadgeProps {
  const isLoading = status === 'loading'
  const hasError = status === 'error'

  switch (step) {
    case EoaTwapSigningSteps.ZeroApprovePoller:
    case EoaTwapSigningSteps.ApprovePoller:
      return isLoading
        ? {
            children: t`Approval pending`,
            type: 'information',
          }
        : {
            children: t`Action required`,
            type: hasError ? 'error' : 'alert',
          }

    case EoaTwapSigningSteps.PermitPoller:
      return isLoading
        ? {
            children: t`Permit pending`,
            type: 'information',
          }
        : {
            children: t`Action required`,
            type: hasError ? 'error' : 'alert',
          }

    case EoaTwapSigningSteps.TwapSign:
      return isLoading
        ? {
            children: t`Signature pending`,
            type: 'information',
          }
        : {
            children: t`Action required`,
            type: hasError ? 'error' : 'alert',
          }

    case EoaTwapSigningSteps.SubmitTwap:
      return {
        children: t`Activating`,
        type: 'information',
      }

    case EoaTwapSigningSteps.SubmitTwapSlow:
      return {
        children: t`Still activating`,
        type: 'information',
      }

    case EoaTwapSigningSteps.Success:
      return {
        children: t`Active`,
        type: 'success',
      }
  }
}

export function getEoaTwapCurrentStepButton(
  step: EoaTwapSigningSteps,
  status: OrderStepStatus,
  symbol: string,
  amountToApprove?: CurrencyAmount<Currency> | null,
  isDca = false,
): EoaTwapCurrentStepButtonProps | null {
  const isLoading = status === 'loading'
  const hasError = status === 'error'

  switch (step) {
    case EoaTwapSigningSteps.ZeroApprovePoller:
      return isLoading
        ? {
            children: (
              <LongLoadText>
                {t`Revoking approval`}
                <ThreeDots />
              </LongLoadText>
            ),
            disabled: true,
          }
        : hasError
          ? {
              children: t`Revoke approval`,
              disabled: false,
            }
          : getConfirmWithWalletButton()

    case EoaTwapSigningSteps.ApprovePoller:
      return isLoading
        ? {
            children: (
              <LongLoadText>
                {getEoaTwapApprovingButtonLabel(symbol, amountToApprove)}
                <ThreeDots />
              </LongLoadText>
            ),
            disabled: true,
          }
        : hasError
          ? {
              children: getEoaTwapStepLabel(step, symbol, amountToApprove),
              disabled: false,
            }
          : getConfirmWithWalletButton()

    case EoaTwapSigningSteps.PermitPoller:
      return isLoading
        ? {
            children: (
              <LongLoadText>
                {getEoaTwapApprovingButtonLabel(symbol, amountToApprove)}
                <ThreeDots />
              </LongLoadText>
            ),
            disabled: true,
          }
        : hasError
          ? {
              children: getEoaTwapApprovalAmountLabel({ action: 'approve', symbol, amountToApprove }),
              disabled: false,
            }
          : getConfirmWithWalletButton()

    case EoaTwapSigningSteps.TwapSign:
      return isLoading
        ? {
            children: (
              <LongLoadText>
                {isDca ? t`Activating DCA` : t`Activating TWAP`}
                <ThreeDots />
              </LongLoadText>
            ),
            disabled: true,
          }
        : hasError
          ? {
              children: t`Try again`,
              disabled: false,
            }
          : getConfirmWithWalletButton()

    default:
      // No more button past `TwapSign`, as we are just waiting for the tx confirmation.
      return null
  }
}

export function getEoaTwapStepDescription(
  step: EoaTwapSigningSteps,
  status: OrderStepStatus,
  token?: Currency,
  options?: EoaTwapStepDescriptionOptions,
): ReactNode | undefined {
  if (status === 'success') {
    return buildEoaTwapStepSuccessDescription(step, token, options)
  }

  const isLoading = status === 'loading'
  const tokenElement = token ? <TwapOrderStepTokenInfo token={token} /> : null

  switch (step) {
    case EoaTwapSigningSteps.ZeroApprovePoller:
    case EoaTwapSigningSteps.ApprovePoller:
      return isLoading ? (
        <>
          <p>
            {t`Approval submitted. Waiting for network confirmation`}
            <ThreeDots />
          </p>
          {tokenElement}
        </>
      ) : (
        <>
          <p>{t`Review and confirm in your wallet to continue.`}</p>
          {tokenElement}
        </>
      )

    case EoaTwapSigningSteps.PermitPoller:
      // PermitPoller creates an off-chain signature, so there's no loading state for it.
      return (
        <>
          <p>{t`Review and confirm in your wallet to continue.`}</p>
          {tokenElement}
        </>
      )

    case EoaTwapSigningSteps.TwapSign:
      return isLoading ? (
        <>
          <p>
            {t`Transaction submitted. Waiting for network confirmation`}
            <ThreeDots />
          </p>
        </>
      ) : (
        t`Review and confirm in your wallet to continue.`
      )

    case EoaTwapSigningSteps.SubmitTwap:
      return options?.isDca
        ? t`CoW Swap will show your DCA plan here after confirmation.`
        : t`Sit tight! We're getting your order ready`

    case EoaTwapSigningSteps.SubmitTwapSlow:
      return options?.isDca
        ? t`DCA activation needs more time. Do not submit the plan again.`
        : t`This is taking longer than usual. We're still getting your order ready.`

    case EoaTwapSigningSteps.Success:
      return undefined
  }
}

export function getEoaTwapStepLabel(
  step: EoaTwapSigningSteps,
  symbol?: string,
  amountToApprove?: CurrencyAmount<Currency> | null,
  isDca = false,
): ReactNode {
  switch (step) {
    case EoaTwapSigningSteps.ZeroApprovePoller:
      return t`Revoke approval`
    case EoaTwapSigningSteps.ApprovePoller:
      return getEoaTwapApprovalAmountLabel({ action: 'approve', symbol, amountToApprove })
    case EoaTwapSigningSteps.PermitPoller:
      return getEoaTwapApprovalAmountLabel({ action: 'permit', symbol, amountToApprove })
    case EoaTwapSigningSteps.TwapSign:
      return isDca ? t`Confirm DCA` : t`Sign TWAP`
    case EoaTwapSigningSteps.SubmitTwap:
      return isDca ? t`Activating DCA` : t`Activating TWAP`
    case EoaTwapSigningSteps.SubmitTwapSlow:
      return isDca ? t`Still activating DCA` : t`Still activating TWAP`
    case EoaTwapSigningSteps.Success:
      return ''
  }
}

export function getEoaTwapWalletActionSummaryLabel(
  step: EoaTwapSigningSteps,
  symbol: string | undefined,
  amountToApprove?: CurrencyAmount<Currency> | null,
  isDca = false,
): null | ReactNode {
  if (ACTIVATION_STEPS.has(step) || step === EoaTwapSigningSteps.Success) return null
  return getEoaTwapStepLabel(step, symbol, amountToApprove, isDca)
}

function buildEoaTwapStepSuccessDescription(
  step: EoaTwapSigningSteps,
  token: Currency | undefined,
  options?: EoaTwapStepDescriptionOptions,
): ReactNode | undefined {
  const summaryLine = buildEoaTwapWalletActionSummaryLine({
    step,
    symbol: token?.symbol,
    chainId: options?.chainId,
    completedStepTxHashes: options?.completedStepTxHashes,
    amountToApprove: options?.amountToApprove,
    isDca: options?.isDca,
  })

  if (!summaryLine) {
    return undefined
  }

  const tokenElement = TOKEN_WALLET_ACTION_STEPS.has(step) && token ? <TwapOrderStepTokenInfo token={token} /> : null

  return (
    <>
      {summaryLine}
      {tokenElement}
    </>
  )
}

function buildEoaTwapWalletActionsCompleteDescription({
  isDca,
  walletActionSteps,
  completedStepTxHashes,
  token,
  chainId,
  amountToApprove,
}: BuildEoaTwapWalletActionsCompleteDescriptionParams): ReactNode {
  const symbol = token?.symbol

  return (
    <>
      {walletActionSteps.map((step) => {
        const summaryLine = buildEoaTwapWalletActionSummaryLine({
          step,
          isDca,
          symbol,
          chainId,
          completedStepTxHashes,
          amountToApprove,
        })

        if (!summaryLine) {
          return null
        }

        return <Fragment key={step}>{summaryLine}</Fragment>
      })}
    </>
  )
}

function buildEoaTwapWalletActionSummaryLine({
  isDca,
  step,
  symbol,
  chainId,
  completedStepTxHashes,
  amountToApprove,
}: BuildEoaTwapWalletActionSummaryLineParams): ReactNode {
  const label = getEoaTwapWalletActionSummaryLabel(step, symbol, amountToApprove, isDca)
  const outcome = getEoaTwapWalletActionOutcome(step)

  if (!label || !outcome) {
    return null
  }

  const txHash = completedStepTxHashes?.[step]
  const explorerUrl =
    chainId && txHash && outcome.hasTxLink ? getExplorerLink(chainId, txHash, ExplorerDataType.TRANSACTION) : undefined

  return (
    <p>
      {label} ·{' '}
      {explorerUrl ? (
        <TwapNetworkExplorerLink href={explorerUrl}>{outcome.label} ↗</TwapNetworkExplorerLink>
      ) : (
        outcome.label
      )}
    </p>
  )
}

function getConfirmWithWalletButton(): EoaTwapCurrentStepButtonProps {
  return {
    children: (
      <LongLoadText>
        {t`Confirm with your wallet`}
        <ThreeDots />
      </LongLoadText>
    ),
    disabled: true,
  }
}

function getEoaTwapActivationStepStatus(signingStep: EoaTwapSigningStepState): OrderStepStatus {
  if (signingStep.phase === EoaTwapSigningPhase.Confirmed) {
    return 'success'
  }

  return signingStep.phase === EoaTwapSigningPhase.WaitingForTx ? 'loading' : 'active'
}

function getEoaTwapApprovingButtonLabel(
  symbol: string,
  amountToApprove: CurrencyAmount<Currency> | null | undefined,
): ReactNode {
  if (amountToApprove && !isMaxAmountToApprove(amountToApprove)) {
    return (
      <Trans>
        Approving <TokenAmount amount={amountToApprove} /> <TokenSymbol token={amountToApprove.currency} />
      </Trans>
    )
  }

  if (amountToApprove && isMaxAmountToApprove(amountToApprove)) {
    return t`Approving ${symbol} (unlimited)`
  }

  return t`Approving ${symbol}`
}

function getEoaTwapWalletActionOutcome(step: EoaTwapSigningSteps): null | EoaTwapWalletActionOutcome {
  switch (step) {
    case EoaTwapSigningSteps.ZeroApprovePoller:
    case EoaTwapSigningSteps.ApprovePoller:
      return { label: t`Confirmed`, hasTxLink: true }
    case EoaTwapSigningSteps.PermitPoller:
      return { label: t`Signed`, hasTxLink: false }
    case EoaTwapSigningSteps.TwapSign:
      return { label: t`Confirmed`, hasTxLink: true }
    default:
      return null
  }
}
