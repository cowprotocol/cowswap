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
import { HighFeeWarning, useHighFeeWarning } from 'modules/tradeWidgetAddons'

import { DcaConfirmDetails } from './DcaConfirmDetails'
import { TwapBadge, TwapTradeConfirmationDetails } from './TwapConfirmModal.styled'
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

import type { DcaReview } from '../../state/dcaDraft.atoms'

export function DcaConfirmModal(): ReactNode {
  const snapshot = useAtomValue(dcaReviewAtom)
  const { account, chainId } = useWalletInfo()
  const { review: latest, validation } = useDcaSetup()
  const { feeWarningAccepted } = useHighFeeWarning()
  const handlerRequired = useIsFallbackHandlerRequired()
  const [handlerConsent, setHandlerConsent] = useState<typeof snapshot>(null)
  if (!snapshot) return null

  const { plan, owner } = snapshot
  const isCurrent =
    !!latest &&
    !!account &&
    areAddressesEqual(account, owner) &&
    chainId === plan.order.sellAmount.currency.chainId &&
    isSameOrder(plan.order, latest.order)
  const handlerAccepted = handlerConsent === snapshot

  return (
    <TwapConfirmModal
      dca={plan}
      blockConfirm={!isCurrent || validation !== null || !feeWarningAccepted || (handlerRequired && !handlerAccepted)}
      warnings={
        <>
          {!isCurrent && (
            <InlineBanner>
              <Trans>This review is out of date. Return to the form.</Trans>
            </InlineBanner>
          )}
          <HighFeeWarning />
          {handlerRequired && (
            <FallbackHandlerWarning
              isFallbackHandlerSetupAccepted={handlerAccepted}
              toggleFallbackHandlerSetupFlag={(accepted) => setHandlerConsent(accepted ? snapshot : null)}
            />
          )}
        </>
      }
    />
  )
}

// eslint-disable-next-line max-lines-per-function
export function TwapConfirmModal({
  dca,
  blockConfirm = false,
  warnings,
}: {
  dca?: DcaReview
  blockConfirm?: boolean
  warnings?: ReactNode
}): ReactNode {
  const { account } = useWalletInfo()
  const commonTradeConfirmContext = useCommonTradeConfirmContext()
  const { twapOrder, recipient, recipientAddress } = useReviewedOrder(dca)
  const slippage = useTwapSlippage()
  const createTwapOrder = useCreateTwapOrder()
  const priceImpact = useTradePriceImpact()
  const fallbackHandlerIsNotSet = useIsFallbackHandlerRequired()

  const { timeInterval, numOfParts } = twapOrder || {}
  const partDuration = timeInterval
  const totalDuration = timeInterval && numOfParts ? timeInterval * numOfParts : undefined

  const {
    inputCurrencyInfo,
    inputSymbolLabel,
    isConfirmDisabled,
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
  const titleElement = getConfirmTitle(copy, { badgeProps, hasSigningPlan, isEoaTwapSuccess })

  const tradeDetailsElement = dca ? (
    !hasSigningPlan && (
      <DcaConfirmDetails
        review={dca}
        account={account}
        approval={approval}
        rateInfoParams={frozenRateInfoParams}
        receiveAmountInfo={frozenReceiveAmountInfo}
      />
    )
  ) : frozenReceiveAmountInfo && numOfParts ? (
    <TwapTradeConfirmationDetails
      rateInfoParams={frozenRateInfoParams}
      receiveAmountInfo={frozenReceiveAmountInfo}
      slippage={frozenSlippage}
      recipient={recipient}
      recipientAddress={recipientAddress}
      account={account}
      startTime={twapOrder?.startTime}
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
    ? { review: t`Review DCA plan`, order: t`DCA plan`, place: t`Place DCA plan` }
    : { review: t`Review TWAP`, order: t`TWAP order`, place: t`Place TWAP order` }
}

function getConfirmTitle(
  copy: ReturnType<typeof getConfirmCopy>,
  {
    badgeProps,
    hasSigningPlan,
    isEoaTwapSuccess,
  }: Pick<ReturnType<typeof useEoaTwapPlan>, 'badgeProps' | 'hasSigningPlan' | 'isEoaTwapSuccess'>,
): ReactElement | string | undefined {
  if (isEoaTwapSuccess) return undefined
  if (!hasSigningPlan) return copy.review
  return (
    <>
      {copy.order} {badgeProps && <TwapBadge {...badgeProps} />}
    </>
  )
}

function isSameOrder(order: DcaReview['order'], latest: DcaReview['order']): boolean {
  return (
    areAddressesEqual(order.receiver, latest.receiver) &&
    order.startTime === latest.startTime &&
    order.timeInterval === latest.timeInterval &&
    order.numOfParts === latest.numOfParts &&
    order.span === latest.span &&
    order.sellAmount.currency.equals(latest.sellAmount.currency) &&
    order.sellAmount.equalTo(latest.sellAmount) &&
    order.buyAmount.currency.equals(latest.buyAmount.currency) &&
    order.buyAmount.equalTo(latest.buyAmount)
  )
}

function useReviewedOrder(dca?: DcaReview): {
  twapOrder: ReturnType<typeof useTwapOrder>
  recipient: string | null | undefined
  recipientAddress: string | null | undefined
} {
  const { recipient, recipientAddress } = useAdvancedOrdersDerivedState()
  const twapOrder = useTwapOrder()
  if (!dca) return { twapOrder, recipient, recipientAddress }

  return {
    twapOrder,
    recipient: dca.recipient,
    recipientAddress: dca.order.receiver,
  }
}
