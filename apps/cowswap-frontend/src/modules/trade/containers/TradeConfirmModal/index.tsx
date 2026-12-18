import { useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, useCallback } from 'react'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { areAddressesEqual, isSolanaChain, isSupportedAddress, SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { Command, UiOrderType } from '@cowprotocol/types'
import { UI } from '@cowprotocol/ui'
import { isSafeWalletAtom, useWalletInfo } from '@cowprotocol/wallet'

import {
  useSigningStep,
  useSolanaSigningDeadline,
  SolanaSigningDeadlineState,
  solanaSigningDeadlineAtom,
  solanaSigningAbandonedAtom,
} from 'entities/trade'
import styled from 'styled-components/macro'

import { isMaxAmountToApprove } from 'modules/erc20Approve'
import {
  useHasNotificationSubscription,
  useOpenNotificationSidebar,
  useTelegramNotificationsAvailability,
  useTrackOrderBannerDismissal,
} from 'modules/notifications'

import { PermitModal } from 'common/containers/PermitModal'
import { OrderSubmittedContent } from 'common/pure/OrderSubmittedContent'
import { TransactionErrorContent } from 'common/pure/TransactionErrorContent'
import { TradeAmounts } from 'common/types'

import { useDerivedTradeState } from '../../hooks/useDerivedTradeState'
import { useTradeConfirmActions } from '../../hooks/useTradeConfirmActions'
import { useTradeConfirmState } from '../../hooks/useTradeConfirmState'
import { SolanaSigningCountdown } from '../../pure/SolanaSigningCountdown'

const Container = styled.div`
  background: var(${UI.COLOR_PAPER});
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});
  box-shadow: ${({ theme }) => theme.boxShadow1};
  overflow: hidden;

  .modalMode & {
    box-shadow: none;
  }
`

export interface TradeConfirmModalProps extends React.PropsWithChildren {
  orderType: UiOrderType
  submittedContent?: ReactNode
  submittedTitle?: string
  showGetNotifiedMessage?: boolean
  onViewOrders?: () => void | Promise<void>
}

interface InnerComponentProps extends React.PropsWithChildren {
  chainId: SupportedChainId
  account: string
  orderType: UiOrderType
  error: string | null
  pendingTrade: TradeAmounts | null
  customRecipient: string | null
  solanaSigningDeadline: SolanaSigningDeadlineState | null
  onSolanaSigningExpiredDismiss: Command
  transactionHash: string | null
  onDismiss: Command
  permitSignatureState: string | undefined
  permitAmount: CurrencyAmount<Currency> | null
  isSafeWallet: boolean
  submittedContent?: ReactNode
  submittedTitle?: string
  showGetNotifiedMessage: boolean
  onGetNotifiedClick: () => void
  onDismissGetNotifiedMessage: () => void
  onViewOrders?: () => void | Promise<void>
}

export function TradeConfirmModal({
  children,
  submittedContent,
  submittedTitle,
  orderType,
  showGetNotifiedMessage,
  onViewOrders,
}: TradeConfirmModalProps): ReactNode {
  const { chainId, account } = useWalletInfo()
  const isSafeWallet = useAtomValue(isSafeWalletAtom)
  const { permitSignatureState, permitAmount, pendingTrade, transactionHash, error } = useTradeConfirmState()
  const recipient = useDerivedTradeState()?.recipient
  const tradeConfirmActions = useTradeConfirmActions()
  const { onDismiss } = tradeConfirmActions
  const signingStep = useSigningStep()
  const solanaSigningDeadline = useSolanaSigningDeadline()
  const setSolanaSigningDeadline = useSetAtom(solanaSigningDeadlineAtom)
  const setSolanaSigningAbandoned = useSetAtom(solanaSigningAbandonedAtom)

  // The wallet prompt can't be cancelled programmatically: the abandoned flag silences its eventual
  // rejection, and price confirmation is forced because the quote kept refreshing meanwhile.
  const onSolanaSigningExpiredDismiss = useCallback(() => {
    setSolanaSigningAbandoned(true)
    setSolanaSigningDeadline(null)
    tradeConfirmActions.onOpen(true)
  }, [setSolanaSigningAbandoned, setSolanaSigningDeadline, tradeConfirmActions])
  const { isAvailable: areTelegramNotificationsAvailable } = useTelegramNotificationsAvailability()
  const { hasSubscription, isLoading: isNotificationSubscriptionLoading } = useHasNotificationSubscription()
  const openNotificationSidebar = useOpenNotificationSidebar()
  const { isDismissed: isTrackOrderBannerDismissed, dismiss: dismissTrackOrderBanner } = useTrackOrderBannerDismissal()

  const handleGetNotifiedClick = useCallback(() => {
    openNotificationSidebar()
  }, [openNotificationSidebar])

  if (!account) return null

  const customRecipient =
    recipient && isSupportedAddress(recipient) && !areAddressesEqual(recipient, account) ? recipient : null

  return (
    <Container>
      <InnerComponent
        chainId={chainId}
        account={account}
        error={error}
        orderType={orderType}
        pendingTrade={pendingTrade}
        customRecipient={customRecipient}
        solanaSigningDeadline={solanaSigningDeadline}
        onSolanaSigningExpiredDismiss={onSolanaSigningExpiredDismiss}
        transactionHash={transactionHash}
        onDismiss={onDismiss}
        // Disable default permit flow when signingStep is set
        permitSignatureState={signingStep ? undefined : permitSignatureState}
        permitAmount={permitAmount}
        isSafeWallet={isSafeWallet}
        submittedContent={submittedContent}
        submittedTitle={submittedTitle}
        showGetNotifiedMessage={Boolean(
          showGetNotifiedMessage &&
            areTelegramNotificationsAvailable &&
            !isNotificationSubscriptionLoading &&
            !hasSubscription &&
            !isInjectedWidget() &&
            !isTrackOrderBannerDismissed,
        )}
        onGetNotifiedClick={handleGetNotifiedClick}
        onDismissGetNotifiedMessage={dismissTrackOrderBanner}
        onViewOrders={onViewOrders}
      >
        {children}
      </InnerComponent>
    </Container>
  )
}

function InnerComponent({
  account,
  chainId,
  children,
  error,
  isSafeWallet,
  onDismiss,
  orderType,
  pendingTrade,
  customRecipient,
  solanaSigningDeadline,
  onSolanaSigningExpiredDismiss,
  permitSignatureState,
  permitAmount,
  transactionHash,
  submittedContent,
  submittedTitle,
  showGetNotifiedMessage,
  onGetNotifiedClick,
  onDismissGetNotifiedMessage,
  onViewOrders,
}: InnerComponentProps): ReactNode {
  if (error) {
    return <TransactionErrorContent message={error} onDismiss={onDismiss} />
  }

  if (pendingTrade && permitSignatureState && permitSignatureState !== 'signed') {
    const step = permitSignatureState === 'signed' ? 'submit' : 'approve'
    return (
      <PermitModal
        inputAmount={pendingTrade.inputAmount}
        outputAmount={pendingTrade.outputAmount}
        amountToApprove={permitAmount && !isMaxAmountToApprove(permitAmount) ? permitAmount : undefined}
        step={step}
        onDismiss={onDismiss}
        orderType={orderType}
      />
    )
  }

  if (pendingTrade && solanaSigningDeadline && isSolanaChain(chainId)) {
    return (
      <SolanaSigningCountdown
        expiresAt={solanaSigningDeadline.expiresAt}
        durationMs={solanaSigningDeadline.durationMs}
        inputAmount={pendingTrade.inputAmount}
        outputAmount={pendingTrade.outputAmount}
        recipient={customRecipient}
        onDismiss={onDismiss}
        onExpiredDismiss={onSolanaSigningExpiredDismiss}
      />
    )
  }

  if (transactionHash) {
    return (
      submittedContent || (
        <OrderSubmittedContent
          chainId={chainId}
          account={account}
          isSafeWallet={isSafeWallet}
          onDismiss={onDismiss}
          hash={transactionHash}
          title={submittedTitle}
          showGetNotifiedMessage={showGetNotifiedMessage}
          onGetNotifiedClick={onGetNotifiedClick}
          onDismissGetNotifiedMessage={onDismissGetNotifiedMessage}
          onViewOrders={onViewOrders}
        />
      )
    )
  }

  return children
}
