import { useAtomValue } from 'jotai'
import { ReactElement, ReactNode } from 'react'

import { UiOrderType } from '@cowprotocol/types'
import { useWalletInfo } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'

import { useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useViewPlacedOrder } from 'modules/ordersTable'
import {
  canonicalBatchNextBatchAtom,
  TradeConfirmation,
  TradeConfirmModal,
  useCommonTradeConfirmContext,
  useFreezeWhileConfirming,
  useTradePriceImpact,
} from 'modules/trade'

import { TwapBadge, TwapTradeConfirmationDetails } from './TwapConfirmModal.styled'
import { TwapDetailsDisclosure } from './TwapDetailsDisclosure'
import { useEoaTwapPlan } from './useEoaTwapPlan'
import { useTwapConfirmCurrencyPreview } from './useTwapConfirmCurrencyPreview'

import { useCreateTwapOrder } from '../../hooks/useCreateTwapOrder'
import { useEoaTwapDismissOnFinalStatus } from '../../hooks/useEoaTwapDismissOnFinalStatus'
import { useEoaTwapLeaveConfirmation } from '../../hooks/useEoaTwapLeaveConfirmation'
import { useIsFallbackHandlerRequired } from '../../hooks/useFallbackHandlerVerification'
import { useTwapOrder } from '../../hooks/useTwapOrder'
import { useTwapSlippage } from '../../hooks/useTwapSlippage'
import { EoaTwapLeaveSetupModal } from '../../pure/EoaTwapLeaveSetupModal/EoaTwapLeaveSetupModal.pure'
import { eoaTwapSigningStepAtom } from '../../state/eoaTwapSigningStepAtom'
import { EoaTwapSigningPendingContent } from '../EoaTwapSigningPendingContent/EoaTwapSigningPendingContent'
import { EoaTwapSuccessHeading } from '../EoaTwapSigningPendingContent/EoaTwapSuccessContent.pure'
import { TwapFormWarnings } from '../TwapFormWarnings/TwapFormWarnings.container'

import type { TwapApprovalPreview } from './useEoaTwapPlan'
import type { TwapOrderReview } from './useTwapConfirmCurrencyPreview'

// eslint-disable-next-line max-lines-per-function
export function TwapConfirmModal({
  dca,
  blockConfirm = false,
  warnings,
}: {
  dca?: TwapOrderReview & {
    renderDetails: (details: {
      startTime: number | undefined
      account: string | undefined
      approval: TwapApprovalPreview
      rateInfoParams: ReturnType<typeof useTwapConfirmCurrencyPreview>['rateInfoParams']
      receiveAmountInfo: ReturnType<typeof useTwapConfirmCurrencyPreview>['receiveAmountInfo']
    }) => ReactNode
  }
  blockConfirm?: boolean
  warnings?: ReactNode
}): ReactNode {
  const { account } = useWalletInfo()
  const commonTradeConfirmContext = useCommonTradeConfirmContext()
  const { twapOrder, recipient, recipientAddress } = useReviewedOrder(dca)
  const slippage = useTwapSlippage()
  const createTwapOrder = useCreateTwapOrder(dca?.order)
  const priceImpact = useTradePriceImpact()
  const fallbackHandlerIsNotSet = useIsFallbackHandlerRequired()

  const { timeInterval, numOfParts } = twapOrder || {}
  const partDuration = timeInterval
  const totalDuration = timeInterval && numOfParts ? timeInterval * numOfParts : undefined

  const {
    inputCurrencyInfo,
    inputSymbolLabel,
    isConfirmDisabled,
    isEoaTwap,
    isInsufficientBalance,
    localFormValidation,
    outputCurrencyInfo,
    rateInfoParams,
    receiveAmountInfo,
  } = useTwapConfirmCurrencyPreview(dca)

  // Freeze every quote-derived value shown in the review screen once the user clicks confirm, so
  // the modal can never display a different amount than what was actually confirmed/signed.
  const {
    receiveAmountInfo: frozenReceiveAmountInfo,
    rateInfoParams: frozenRateInfoParams,
    slippage: frozenSlippage,
  } = useFreezeWhileConfirming({ receiveAmountInfo, rateInfoParams, slippage })

  const startTime = useReviewStartTime(isEoaTwap, twapOrder?.startTime)
  const isDca = !!dca
  const { approval, badgeProps, buttonProps, hasSigningPlan, isEoaTwapSuccess, onDismiss, steps } = useEoaTwapPlan({
    isDca,
    inputToken: inputCurrencyInfo.amount?.currency,
    inputSymbolLabel,
    sellAmount: twapOrder?.sellAmount,
  })

  const dismissSuccessState = useViewPlacedOrder(onDismiss)
  const onViewOrders = useViewPlacedOrder()
  useEoaTwapDismissOnFinalStatus(onDismiss)

  const { lockDismiss, leaveSetupModalProps, onDismissRequest } = useEoaTwapLeaveConfirmation({
    symbol: inputSymbolLabel,
    onDismiss,
  })

  const copy = getConfirmCopy(isDca)
  const titleElement = getConfirmTitle(copy, { badgeProps, hasSigningPlan, isEoaTwapSuccess }, isDca)

  const tradeDetailsElement = dca ? (
    <TwapDetailsDisclosure isCollapsible={hasSigningPlan} label={t`Plan details`}>
      {dca.renderDetails({
        startTime,
        account,
        approval,
        rateInfoParams: frozenRateInfoParams,
        receiveAmountInfo: frozenReceiveAmountInfo,
      })}
    </TwapDetailsDisclosure>
  ) : frozenReceiveAmountInfo && numOfParts ? (
    <TwapTradeConfirmationDetails
      rateInfoParams={frozenRateInfoParams}
      receiveAmountInfo={frozenReceiveAmountInfo}
      slippage={frozenSlippage}
      recipient={recipient}
      recipientAddress={recipientAddress}
      account={account}
      startTime={startTime}
      numOfParts={numOfParts}
      partDuration={partDuration}
      totalDuration={totalDuration}
      isCollapsible={hasSigningPlan}
    />
  ) : null

  return (
    <>
      <TradeConfirmModal
        orderType={isDca ? UiOrderType.DCA : UiOrderType.TWAP}
        showGetNotifiedMessage
        onViewOrders={onViewOrders}
        submittedTitle={isDca ? t`DCA plan submitted to Safe` : undefined}
      >
        <TradeConfirmation
          {...commonTradeConfirmContext}
          title={titleElement}
          inputCurrencyInfo={inputCurrencyInfo}
          outputCurrencyInfo={outputCurrencyInfo}
          onConfirm={() => (blockConfirm ? Promise.resolve(false) : createTwapOrder(fallbackHandlerIsNotSet))}
          onDismiss={onDismissRequest}
          isConfirmDisabled={isConfirmDisabled || blockConfirm}
          priceImpact={priceImpact}
          buttonText={isInsufficientBalance ? t`Insufficient ${inputSymbolLabel} balance` : copy.place}
          recipient={recipient}
          hasSigningPlan={hasSigningPlan}
          lockDismiss={lockDismiss}
          headerContent={
            isEoaTwapSuccess && !isDca ? <EoaTwapSuccessHeading hasOrdersTable={!!dismissSuccessState} /> : null
          }
        >
          {(restContent) => (
            <>
              {tradeDetailsElement}
              {isEoaTwapSuccess ? null : restContent}
              {hasSigningPlan
                ? null
                : (warnings ?? <TwapFormWarnings localFormValidation={localFormValidation} isConfirmationModal />)}
              {steps || isEoaTwapSuccess ? (
                <EoaTwapSigningPendingContent
                  isDca={isDca}
                  steps={steps ?? []}
                  buttonProps={buttonProps}
                  onDismiss={onDismiss}
                  onViewOrders={dismissSuccessState}
                />
              ) : null}
            </>
          )}
        </TradeConfirmation>
      </TradeConfirmModal>

      {leaveSetupModalProps ? <EoaTwapLeaveSetupModal {...leaveSetupModalProps} isDca={isDca} /> : null}
    </>
  )
}

function getConfirmCopy(isDca: boolean): { review: string; order: string; place: string } {
  return isDca
    ? { review: t`Review DCA plan`, order: t`DCA plan`, place: t`Confirm DCA plan` }
    : { review: t`Review TWAP`, order: t`TWAP order`, place: t`Place TWAP order` }
}

function getConfirmTitle(
  copy: ReturnType<typeof getConfirmCopy>,
  {
    badgeProps,
    hasSigningPlan,
    isEoaTwapSuccess,
  }: Pick<ReturnType<typeof useEoaTwapPlan>, 'badgeProps' | 'hasSigningPlan' | 'isEoaTwapSuccess'>,
  isDca: boolean,
): ReactElement | string | undefined {
  if (isEoaTwapSuccess && !isDca) return undefined
  if (!hasSigningPlan) return copy.review
  return (
    <>
      {copy.order} {badgeProps && <TwapBadge {...badgeProps} />}
    </>
  )
}

function useReviewedOrder(dca?: TwapOrderReview): {
  twapOrder: ReturnType<typeof useTwapOrder>
  recipient: string | null | undefined
  recipientAddress: string | null | undefined
} {
  const { recipient, recipientAddress } = useAdvancedOrdersDerivedState()
  const twapOrder = useTwapOrder(dca?.order)
  if (!dca) return { twapOrder, recipient, recipientAddress }

  return {
    twapOrder,
    recipient: dca.recipient,
    recipientAddress: dca.order.receiver,
  }
}

function useReviewStartTime(isEoaTwap: boolean, scheduledStart?: number): number | undefined {
  const nextBatch = useAtomValue(canonicalBatchNextBatchAtom)
  const reviewedStartTime = useFreezeWhileConfirming(isEoaTwap ? nextBatch : undefined)
  const placedStartTime = useAtomValue(eoaTwapSigningStepAtom)?.startTime
  return scheduledStart || (placedStartTime ?? reviewedStartTime)
}
