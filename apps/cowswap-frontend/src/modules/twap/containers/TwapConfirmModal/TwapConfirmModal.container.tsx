import { useAtomValue } from 'jotai'
import { ReactElement, ReactNode, useState } from 'react'

import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { UiOrderType } from '@cowprotocol/types'
import { InlineBanner } from '@cowprotocol/ui'
import { useWalletInfo } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'

import { useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useViewPlacedOrder } from 'modules/ordersTable'
import {
  TradeConfirmation,
  TradeConfirmModal,
  useCommonTradeConfirmContext,
  useFreezeWhileConfirming,
  useTradePriceImpact,
} from 'modules/trade'
import { useHighFeeWarning, HighFeeWarning } from 'modules/tradeWidgetAddons'

import { DcaConfirmDetails } from './DcaConfirmDetails'
import { TwapBadge, TwapTradeConfirmationDetails } from './TwapConfirmModal.styled'
import { TwapDetailsPanel } from './TwapTradeConfirmationDetails'
import { useEoaTwapPlan } from './useEoaTwapPlan'
import { useTwapConfirmCurrencyPreview } from './useTwapConfirmCurrencyPreview'

import { useCreateTwapOrder } from '../../hooks/useCreateTwapOrder'
import { useDcaSetup } from '../../hooks/useDcaSetup'
import { useEoaTwapDismissOnFinalStatus } from '../../hooks/useEoaTwapDismissOnFinalStatus'
import { useEoaTwapLeaveConfirmation } from '../../hooks/useEoaTwapLeaveConfirmation'
import { useIsFallbackHandlerRequired } from '../../hooks/useFallbackHandlerVerification'
import { useTwapOrder } from '../../hooks/useTwapOrder'
import { useTwapSlippage } from '../../hooks/useTwapSlippage'
import { EoaTwapLeaveSetupModal } from '../../pure/EoaTwapLeaveSetupModal/EoaTwapLeaveSetupModal.pure'
import { dcaReviewAtom } from '../../state/dcaDraft.atoms'
import { EoaTwapSigningPendingContent } from '../EoaTwapSigningPendingContent/EoaTwapSigningPendingContent'
import { EoaTwapSuccessHeading } from '../EoaTwapSigningPendingContent/EoaTwapSuccessContent.pure'
import { TwapFormWarnings } from '../TwapFormWarnings/TwapFormWarnings.container'
import { FallbackHandlerWarning } from '../TwapFormWarnings/warnings'

import type { DcaReview } from '../../utils/dcaReview.utils'

export function DcaConfirmModal(): ReactNode {
  const snapshot = useAtomValue(dcaReviewAtom)
  const { account, chainId } = useWalletInfo()
  const { review: latest, validation } = useDcaSetup()

  const { feeWarningAccepted } = useHighFeeWarning()
  const handlerRequired = useIsFallbackHandlerRequired()
  const [acceptedReview, setAcceptedReview] = useState<typeof snapshot>(null)
  const isFallbackHandlerSetupAccepted = !!snapshot && acceptedReview === snapshot
  const current =
    snapshot &&
    latest &&
    account &&
    areAddressesEqual(account, snapshot.owner) &&
    chainId === snapshot.plan.order.sellAmount.currency.chainId &&
    isSameDcaPlan(snapshot.plan, latest)
  // Keep the last displayed terms while a replacement quote is pending.
  const review = useFreezeWhileConfirming(current ? latest : snapshot?.plan, !current)
  if (!review) return null

  return (
    <TwapConfirmModal
      dcaReview={review}
      isDcaReviewCurrent={
        validation === null && !!current && feeWarningAccepted && (!handlerRequired || isFallbackHandlerSetupAccepted)
      }
      dcaWarnings={
        <>
          {!current && (
            <InlineBanner>
              <Trans>This review is out of date. If the quote does not refresh, return to the form.</Trans>
            </InlineBanner>
          )}
          <HighFeeWarning acceptLabel={t`Place plan anyway`} />
          {handlerRequired && (
            <FallbackHandlerWarning
              isFallbackHandlerSetupAccepted={isFallbackHandlerSetupAccepted}
              toggleFallbackHandlerSetupFlag={(accepted) => setAcceptedReview(accepted ? snapshot : null)}
              isDca
            />
          )}
        </>
      }
    />
  )
}

// eslint-disable-next-line max-lines-per-function
export function TwapConfirmModal({
  dcaReview,
  isDcaReviewCurrent,
  dcaWarnings,
}: {
  dcaReview?: DcaReview
  isDcaReviewCurrent?: boolean
  dcaWarnings?: ReactNode
}): ReactNode {
  const { account } = useWalletInfo()
  const commonTradeConfirmContext = useCommonTradeConfirmContext()
  const derived = useAdvancedOrdersDerivedState()
  const defaultOrder = useTwapOrder()
  const dcaOrder = dcaReview?.order
  const twapOrder = dcaOrder ?? defaultOrder
  const recipient = dcaOrder?.receiver ?? derived.recipient
  const slippage = useTwapSlippage()
  const createTwapOrder = useCreateTwapOrder(dcaOrder)
  const priceImpact = useTradePriceImpact()
  const fallbackHandlerIsNotSet = useIsFallbackHandlerRequired()

  const {
    inputCurrencyInfo,
    inputSymbolLabel,
    isConfirmDisabled,
    isInsufficientBalance,
    localFormValidation,
    outputCurrencyInfo,
    rateInfoParams,
    receiveAmountInfo,
  } = useTwapConfirmCurrencyPreview(dcaReview)

  // Freeze every quote-derived value shown in the review screen once the user clicks confirm, so
  // the modal can never display a different amount than what was actually confirmed/signed.
  const {
    receiveAmountInfo: frozenReceiveAmountInfo,
    rateInfoParams: frozenRateInfoParams,
    slippage: frozenSlippage,
  } = useFreezeWhileConfirming({ receiveAmountInfo, rateInfoParams, slippage })

  const { badgeProps, buttonProps, hasSigningPlan, isEoaTwapSuccess, onDismiss, steps, approval } = useEoaTwapPlan({
    inputToken: inputCurrencyInfo.amount?.currency,
    inputSymbolLabel,
    sellAmount: twapOrder?.sellAmount,
    isDca: !!dcaReview,
  })

  const dismissSuccessState = useViewPlacedOrder(onDismiss)
  const onViewOrders = useViewPlacedOrder()
  useEoaTwapDismissOnFinalStatus(onDismiss)

  const { lockDismiss, leaveSetupModalProps, onDismissRequest } = useEoaTwapLeaveConfirmation({
    symbol: inputSymbolLabel,
    onDismiss,
  })

  const showSuccessHeading = isEoaTwapSuccess && !dcaReview
  const copy = getConfirmCopy(!!dcaReview)
  const titleElement = getConfirmTitle(copy, {
    isEoaTwapSuccess: showSuccessHeading,
    hasSigningPlan,
    badgeProps,
  })

  const tradeDetailsElement = dcaReview ? (
    <TwapDetailsPanel isCollapsible={hasSigningPlan}>
      <DcaConfirmDetails
        review={dcaReview}
        account={account}
        approval={approval}
        rateInfoParams={frozenRateInfoParams}
      />
    </TwapDetailsPanel>
  ) : frozenReceiveAmountInfo && twapOrder ? (
    <TwapTradeConfirmationDetails
      rateInfoParams={frozenRateInfoParams}
      receiveAmountInfo={frozenReceiveAmountInfo}
      slippage={frozenSlippage}
      recipient={recipient}
      recipientAddress={derived.recipientAddress}
      account={account}
      startTime={twapOrder.startTime}
      numOfParts={twapOrder.numOfParts}
      partDuration={twapOrder.timeInterval}
      totalDuration={twapOrder.timeInterval * twapOrder.numOfParts}
      isCollapsible={hasSigningPlan}
    />
  ) : null

  return (
    <>
      <TradeConfirmModal orderType={UiOrderType.TWAP} showGetNotifiedMessage onViewOrders={onViewOrders}>
        <TradeConfirmation
          {...commonTradeConfirmContext}
          title={titleElement}
          inputCurrencyInfo={inputCurrencyInfo}
          outputCurrencyInfo={outputCurrencyInfo}
          onConfirm={() =>
            isDcaReviewCurrent === false ? Promise.resolve(false) : createTwapOrder(fallbackHandlerIsNotSet)
          }
          onDismiss={onDismissRequest}
          isConfirmDisabled={isConfirmDisabled || isDcaReviewCurrent === false}
          minimumReceive={dcaReview?.minimumPerTrade.toExact()}
          recipientWarning={getRecipientWarning(dcaReview)}
          priceImpact={priceImpact}
          buttonText={isInsufficientBalance ? t`Insufficient ${inputSymbolLabel} balance` : copy.place}
          recipient={recipient}
          hasSigningPlan={hasSigningPlan}
          lockDismiss={lockDismiss}
          headerContent={showSuccessHeading ? <EoaTwapSuccessHeading hasOrdersTable={!!dismissSuccessState} /> : null}
        >
          {(restContent) => (
            <>
              {tradeDetailsElement}
              {isEoaTwapSuccess ? null : restContent}
              {hasSigningPlan
                ? null
                : (dcaWarnings ?? <TwapFormWarnings localFormValidation={localFormValidation} isConfirmationModal />)}
              {steps || isEoaTwapSuccess ? (
                <EoaTwapSigningPendingContent
                  isDca={!!dcaReview}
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

      {leaveSetupModalProps ? <EoaTwapLeaveSetupModal isDca={!!dcaReview} {...leaveSetupModalProps} /> : null}
    </>
  )
}

function getConfirmCopy(isDca: boolean): { order: string; review: string; place: string } {
  return isDca
    ? { order: t`DCA plan`, review: t`Review DCA plan`, place: t`Place DCA plan` }
    : { order: t`TWAP order`, review: t`Review TWAP`, place: t`Place TWAP order` }
}

function getConfirmTitle(
  copy: ReturnType<typeof getConfirmCopy>,
  {
    isEoaTwapSuccess,
    hasSigningPlan,
    badgeProps,
  }: Pick<ReturnType<typeof useEoaTwapPlan>, 'isEoaTwapSuccess' | 'hasSigningPlan' | 'badgeProps'>,
): ReactElement | string | undefined {
  if (isEoaTwapSuccess) return undefined
  if (!hasSigningPlan) return copy.review

  return (
    <>
      {copy.order} {badgeProps && <TwapBadge {...badgeProps} />}
    </>
  )
}

function getRecipientWarning(review?: DcaReview): ReactNode {
  if (!review) return null
  const { recipient } = review
  const symbol = review.order.buyAmount.currency.symbol
  return (
    <Trans>
      {symbol} goes to {recipient} instead of your connected wallet.
    </Trans>
  )
}

function isSameDcaPlan(plan: DcaReview, latest: DcaReview): boolean {
  const { order } = plan
  return (
    areAddressesEqual(latest.order.receiver, order.receiver) &&
    latest.order.startTime === order.startTime &&
    latest.order.numOfParts === order.numOfParts &&
    latest.order.timeInterval === order.timeInterval &&
    latest.order.span === order.span &&
    latest.order.sellAmount.currency.equals(order.sellAmount.currency) &&
    latest.order.sellAmount.equalTo(order.sellAmount) &&
    latest.order.buyAmount.currency.equals(order.buyAmount.currency) &&
    latest.side === plan.side
  )
}
