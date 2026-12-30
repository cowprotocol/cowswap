import { ReactNode } from 'react'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'

import { AffiliateTraderRewardsRow, useIsRewardsRowEnabled } from 'modules/affiliate'
import {
  ConfirmDetailsItem,
  DividerHorizontal,
  RecipientRow,
  ReviewOrderModalAmountRow,
  TradeFeesAndCosts,
  type ReceiveAmountInfo,
} from 'modules/trade'
import { TwapConfirmDetailsStyles as styledEl, type TwapApprovalPreview } from 'modules/twap'

import { RateInfo, type RateInfoParams } from 'common/pure/RateInfo'
import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import { DcaNetworkCosts } from './DcaNetworkCosts.container'
import { DcaWalletActions } from './DcaWalletActions.container'

import { DcaBalance } from '../pure/DcaReview/DcaBalance.pure'
import { DcaLimitDetails } from '../pure/DcaReview/DcaLimitDetails.pure'
import { DcaScheduleDetails } from '../pure/DcaReview/DcaScheduleDetails.pure'

import type { DcaReview } from '../state/dcaReview.atoms'

interface DcaConfirmDetailsProps {
  startTime: number | undefined
  review: DcaReview
  account: string | undefined
  approval: TwapApprovalPreview
  rateInfoParams: RateInfoParams
  receiveAmountInfo: ReceiveAmountInfo | null
}

export function DcaConfirmDetails(props: DcaConfirmDetailsProps): ReactNode {
  const { startTime, review, account, approval, rateInfoParams, receiveAmountInfo } = props
  const { order, recipient } = review
  const isRewardsRowEnabled = useIsRewardsRowEnabled()

  return (
    <styledEl.Wrapper>
      <RateInfo stylized label={t`Market price`} rateInfoParams={rateInfoParams} noFiat fontSize={13} />
      <TradeFeesAndCosts
        receiveAmountInfo={receiveAmountInfo}
        withTimelineDot={false}
        networkCostsRow={
          <DcaNetworkCosts fee={review.quote.costs.networkFee.amountInSellCurrency} count={order.numOfParts} />
        }
      />
      <DividerHorizontal />
      <DcaLimitDetails
        sellAmount={order.sellAmount}
        numOfParts={order.numOfParts}
        minPartLimit={review.minPartLimit}
        priceProtectionKind={review.priceProtectionKind}
        worstAcceptedPrice={review.worstAcceptedPrice}
        marketPrice={review.marketPrice}
      />
      <DividerHorizontal />
      <DcaScheduleDetails
        numOfParts={order.numOfParts}
        startTime={startTime ?? order.startTime}
        lastPartStartTime={
          startTime
            ? getTwapPartWindow(startTime, order.numOfParts - 1, { t: order.timeInterval, span: order.span }).start
            : review.schedule.lastPartStartTime
        }
        cadenceKey={review.cadence}
      />
      <ReviewOrderModalAmountRow
        amount={order.sellAmount}
        label={t`You spend at most`}
        tooltip={t`The total if every trade fills. Skipped trades do not increase later trades.`}
      />
      <ConfirmDetailsItem label={t`Your balance`} tooltip={t`You can top up your balance while the plan is active.`}>
        <DcaBalance balance={review.balance} fundedParts={review.fundedParts} numOfParts={order.numOfParts} />
      </ConfirmDetailsItem>
      {review.fundedParts === 0n && !order.startTime && (
        <styledEl.LimitNote>
          <Trans>Top up now for the first buy. You can still set up this plan.</Trans>
        </styledEl.LimitNote>
      )}
      <ConfirmDetailsItem label={t`In your wallet`} tooltip={t`Approving spending does not transfer your tokens.`}>
        <DcaWalletActions sellAmount={order.sellAmount} approval={approval} />
      </ConfirmDetailsItem>
      <RecipientRow
        chainId={order.sellAmount.currency.chainId}
        recipient={recipient}
        recipientAddress={order.receiver}
        account={account}
      />
      {isRewardsRowEnabled && (
        <>
          <DividerHorizontal />
          <AffiliateTraderRewardsRow />
        </>
      )}
    </styledEl.Wrapper>
  )
}
