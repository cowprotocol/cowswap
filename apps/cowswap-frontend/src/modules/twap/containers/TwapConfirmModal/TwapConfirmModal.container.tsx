import { useAtomValue } from 'jotai'
import { ReactNode } from 'react'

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

// eslint-disable-next-line max-lines-per-function
export function TwapConfirmModal(): ReactNode {
  const { account } = useWalletInfo()
  const commonTradeConfirmContext = useCommonTradeConfirmContext()
  const { recipient, recipientAddress } = useAdvancedOrdersDerivedState()
  const twapOrder = useTwapOrder()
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
    isEoaTwap,
    isInsufficientBalance,
    localFormValidation,
    outputCurrencyInfo,
    rateInfoParams,
    receiveAmountInfo,
  } = useTwapConfirmCurrencyPreview()

  // Freeze every quote-derived value shown in the review screen once the user clicks confirm, so
  // the modal can never display a different amount than what was actually confirmed/signed.
  const {
    receiveAmountInfo: frozenReceiveAmountInfo,
    rateInfoParams: frozenRateInfoParams,
    slippage: frozenSlippage,
  } = useFreezeWhileConfirming({ receiveAmountInfo, rateInfoParams, slippage })

  const nextBatch = useAtomValue(canonicalBatchNextBatchAtom)
  const reviewedStartTime = useFreezeWhileConfirming(isEoaTwap ? nextBatch : undefined)
  const placedStartTime = useAtomValue(eoaTwapSigningStepAtom)?.startTime

  const { badgeProps, buttonProps, hasSigningPlan, isEoaTwapSuccess, onDismiss, steps } = useEoaTwapPlan({
    inputToken: inputCurrencyInfo.amount?.currency,
    inputSymbolLabel,
  })

  const dismissSuccessState = useViewPlacedOrder(onDismiss)
  const onViewOrders = useViewPlacedOrder()
  useEoaTwapDismissOnFinalStatus(onDismiss)

  const { lockDismiss, leaveSetupModalProps, onDismissRequest } = useEoaTwapLeaveConfirmation({
    symbol: inputSymbolLabel,
    onDismiss,
  })

  const titleBadgeElement = badgeProps ? <TwapBadge {...badgeProps} /> : null
  const titleElement = isEoaTwapSuccess ? undefined : hasSigningPlan ? (
    <>
      {t`TWAP order`} {titleBadgeElement}
    </>
  ) : (
    t`Review TWAP`
  )

  const tradeDetailsElement =
    frozenReceiveAmountInfo && numOfParts ? (
      <TwapTradeConfirmationDetails
        rateInfoParams={frozenRateInfoParams}
        receiveAmountInfo={frozenReceiveAmountInfo}
        slippage={frozenSlippage}
        recipient={recipient}
        recipientAddress={recipientAddress}
        account={account}
        startTime={placedStartTime ?? reviewedStartTime}
        numOfParts={numOfParts}
        partDuration={partDuration}
        totalDuration={totalDuration}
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
          onConfirm={() => createTwapOrder(fallbackHandlerIsNotSet)}
          onDismiss={onDismissRequest}
          isConfirmDisabled={isConfirmDisabled}
          priceImpact={priceImpact}
          buttonText={isInsufficientBalance ? t`Insufficient ${inputSymbolLabel} balance` : t`Place TWAP order`}
          recipient={recipient}
          hasSigningPlan={hasSigningPlan}
          lockDismiss={lockDismiss}
          headerContent={isEoaTwapSuccess ? <EoaTwapSuccessHeading hasOrdersTable={!!dismissSuccessState} /> : null}
        >
          {(restContent) => (
            <>
              {tradeDetailsElement}
              {isEoaTwapSuccess ? null : restContent}
              {hasSigningPlan ? null : (
                <TwapFormWarnings localFormValidation={localFormValidation} isConfirmationModal />
              )}
              {steps || isEoaTwapSuccess ? (
                <EoaTwapSigningPendingContent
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

      {leaveSetupModalProps ? <EoaTwapLeaveSetupModal {...leaveSetupModalProps} /> : null}
    </>
  )
}
