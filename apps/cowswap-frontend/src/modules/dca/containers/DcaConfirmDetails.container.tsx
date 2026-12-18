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

import { DcaNetworkCosts } from './DcaNetworkCosts.container'
import { DcaWalletActions } from './DcaWalletActions.container'

import { DcaBalance } from '../pure/DcaReview/DcaBalance.pure'
import { DcaLimitDetails } from '../pure/DcaReview/DcaLimitDetails.pure'
import { DcaScheduleDetails } from '../pure/DcaReview/DcaScheduleDetails.pure'
import { DcaTopUp } from '../pure/DcaSummary/DcaTopUp.pure'

import type { DcaReview } from '../state/dcaDraft.atoms'

interface DcaConfirmDetailsProps {
  review: DcaReview
  account: string | undefined
  approval: TwapApprovalPreview
  rateInfoParams: RateInfoParams
  receiveAmountInfo: ReceiveAmountInfo | null
}

export function DcaConfirmDetails({
  review,
  account,
  approval,
  rateInfoParams,
  receiveAmountInfo,
}: DcaConfirmDetailsProps): ReactNode {
  const { order, recipient } = review
  const isRewardsRowEnabled = useIsRewardsRowEnabled()

  return (
    <styledEl.Wrapper>
      <RateInfo stylized label={t`Market price`} rateInfoParams={rateInfoParams} noFiat fontSize={13} />
      <TradeFeesAndCosts
        receiveAmountInfo={receiveAmountInfo}
        withTimelineDot={false}
        networkCostsSuffix={<Trans>+ setup gas</Trans>}
        networkCostsTooltipSuffix={<DcaNetworkCosts fee={review.quote.costs.networkFee.amountInSellCurrency} />}
      />
      <DividerHorizontal />
      <DcaLimitDetails
        sellAmount={order.sellAmount}
        numOfParts={order.numOfParts}
        minimumPerTrade={review.minimumPerTrade}
        side={review.side}
        price={review.price}
        marketPrice={review.marketPrice}
      />
      <DividerHorizontal />
      <DcaScheduleDetails
        numOfParts={order.numOfParts}
        startTime={order.startTime}
        validTo={review.schedule.validTo}
        cadenceKey={review.cadence}
      />
      <ReviewOrderModalAmountRow
        amount={order.sellAmount}
        label={t`You spend at most`}
        tooltip={t`The total if every trade fills. Skipped trades do not increase later trades.`}
      />
      <ConfirmDetailsItem label={t`Your balance`} tooltip={t`You can top up your balance while the plan is active.`}>
        <DcaBalance balance={review.balance} funded={review.funded} numOfParts={order.numOfParts} />
      </ConfirmDetailsItem>
      {review.funded !== undefined && review.funded < BigInt(order.numOfParts) && (
        <styledEl.LimitNote>
          <DcaTopUp schedule={review.schedule} funded={review.funded} />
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
