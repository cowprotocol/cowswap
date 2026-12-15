import { useAtomValue } from 'jotai'
import { ReactNode } from 'react'

import { FiatAmount, TokenAmount } from '@cowprotocol/ui'
import { isSafeWalletAtom } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'
import { Plural, Trans, useLingui } from '@lingui/react/macro'

import { AffiliateTraderRewardsRow, useIsRewardsRowEnabled } from 'modules/affiliate'
import {
  ConfirmDetailsItem,
  DividerHorizontal,
  RecipientRow,
  ReviewOrderModalAmountRow,
  TradeFeesAndCosts,
  useFreezeWhileConfirming,
} from 'modules/trade'
import { useUsdAmount } from 'modules/usdAmount'
import { useNeedsZeroApproval } from 'modules/zeroApproval'

import { useTokenAllowance } from 'common/hooks/useTokenAllowance'
import { RateInfo, type RateInfoParams } from 'common/pure/RateInfo'

import * as styledEl from './TwapConfirmDetails.styled'

import { getEoaTwapApprovalAmountLabel } from '../../utils/buildEoaTwapConfirmationPendingSteps'
import { calculateTwapReceivedAmountInfo } from '../../utils/calculateTwapReceivedAmountInfo'
import { CADENCE_SUMMARY } from '../../utils/dcaSchedule.utils'
import { DcaTopUp } from '../DcaTopUp'

import type { TwapApprovalPreview } from './useEoaTwapPlan'
import type { DcaReview } from '../../utils/dcaReview.utils'

interface DcaConfirmDetailsProps {
  review: DcaReview
  account: string | undefined
  approval: TwapApprovalPreview
  rateInfoParams: RateInfoParams
}

export function DcaConfirmDetails({ review, account, approval, rateInfoParams }: DcaConfirmDetailsProps): ReactNode {
  const { order, quote, recipient } = review
  const isRewardsRowEnabled = useIsRewardsRowEnabled()

  return (
    <styledEl.Wrapper>
      <RateInfo stylized label={t`Market price`} rateInfoParams={rateInfoParams} noFiat fontSize={13} />
      <TradeFeesAndCosts
        receiveAmountInfo={calculateTwapReceivedAmountInfo(quote, order.numOfParts)}
        withTimelineDot={false}
        networkCosts={<DcaNetworkCosts review={review} />}
      />
      <DividerHorizontal />
      <DcaLimitDetails review={review} />
      <DividerHorizontal />
      <DcaScheduleDetails review={review} />
      <ReviewOrderModalAmountRow
        amount={order.sellAmount}
        label={t`You spend at most`}
        tooltip={t`The total if every trade fills. Skipped trades do not increase later trades.`}
      />
      <ConfirmDetailsItem label={t`Your balance`} tooltip={t`You can top up your balance while the plan is active.`}>
        <DcaBalance review={review} />
      </ConfirmDetailsItem>
      {review.funded !== undefined && review.funded < BigInt(order.numOfParts) && (
        <styledEl.LimitNote>
          <DcaTopUp schedule={review.schedule} funded={review.funded} />
        </styledEl.LimitNote>
      )}
      <ConfirmDetailsItem label={t`In your wallet`} tooltip={t`Approving spending does not transfer your tokens.`}>
        <DcaWalletActions review={review} approval={approval} />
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

function DcaBalance({ review }: { review: DcaReview }): ReactNode {
  const {
    balance,
    funded,
    order: { numOfParts },
  } = review
  if (!balance || funded === undefined) return '—'

  return (
    <span>
      <TokenAmount amount={balance} tokenSymbol={balance.currency} />,{' '}
      {funded >= BigInt(numOfParts) ? (
        <Trans>covers all {numOfParts} trades</Trans>
      ) : (
        <Plural value={Number(funded)} one="covers # trade" other="covers # trades" />
      )}
    </span>
  )
}

function DcaLimitDetails({ review }: { review: DcaReview }): ReactNode {
  const { order, price, marketPrice, minimumPerTrade, side } = review
  const isCap = side === 'cap'
  const sell = order.sellAmount.currency.symbol
  const buy = minimumPerTrade.currency.symbol
  const base = isCap ? buy : sell
  const unit = isCap ? sell : buy
  const delta = price.divide(marketPrice).subtract(1).multiply(100)
  const percent = (delta.greaterThan(0) ? '+' : '') + delta.toSignificant(4) + '%'
  const limit = price.toSignificant(8, { groupSeparator: ',' })
  const sellEach = order.sellAmount.divide(order.numOfParts)

  return (
    <>
      <ConfirmDetailsItem
        label={isCap ? t`Max price` : t`Min price`}
        tooltip={t`Your price limit includes trading costs and stays fixed once the plan is placed.`}
        withTimelineDot
      >
        <span title={price.toSignificant(18)}>
          <Trans>
            {limit} {unit} per {base}
          </Trans>{' '}
          <styledEl.Muted>({percent})</styledEl.Muted>
        </span>
      </ConfirmDetailsItem>
      <ReviewOrderModalAmountRow
        highlighted
        amount={minimumPerTrade}
        label={t`Minimum per trade`}
        tooltip={t`The least you will receive after costs for each completed trade.`}
      />
      <styledEl.LimitNote>
        {isCap ? (
          <Trans>
            Your max price stays {limit} {unit} for the whole plan.
          </Trans>
        ) : (
          <Trans>
            Your min price stays {limit} {unit} for the whole plan.
          </Trans>
        )}
        <br />
        <Trans>
          A skipped trade keeps its <TokenAmount amount={sellEach} tokenSymbol={sellEach.currency} /> in your wallet.
        </Trans>
      </styledEl.LimitNote>
    </>
  )
}

function DcaNetworkCosts({ review }: { review: DcaReview }): ReactNode {
  const fee = review.quote.costs.networkFee.amountInSellCurrency
  const fiat = useFreezeWhileConfirming(useUsdAmount(fee).value)
  const count = review.order.numOfParts
  const cost = fiat ? <FiatAmount amount={fiat} accurate /> : <TokenAmount amount={fee} tokenSymbol={fee.currency} />

  return (
    <ConfirmDetailsItem
      label={t`Network costs (est.)`}
      tooltip={t`Estimated settlement costs if every trade fills. You also pay gas to place the plan on-chain.`}
    >
      <span>
        ≈
        {fiat ? (
          <FiatAmount amount={fiat.multiply(count)} accurate />
        ) : (
          <TokenAmount amount={fee.multiply(count)} tokenSymbol={fee.currency} />
        )}{' '}
        <Trans>+ gas</Trans>{' '}
        <styledEl.Muted>
          (<Trans>{cost} per trade</Trans>)
        </styledEl.Muted>
      </span>
    </ConfirmDetailsItem>
  )
}

function DcaScheduleDetails({ review }: { review: DcaReview }): ReactNode {
  const { order, schedule } = review
  const { i18n } = useLingui()
  const cadence = i18n._(CADENCE_SUMMARY[review.cadence])
  const ends = new Date(schedule.validTo * 1000).toLocaleDateString(i18n.locale, { dateStyle: 'medium' })

  return (
    <>
      <styledEl.TwapSplitTitle>
        <Trans>
          <Plural value={order.numOfParts} one="# trade" other="# trades" />, {cadence}
        </Trans>
      </styledEl.TwapSplitTitle>
      <ConfirmDetailsItem
        withTimelineDot
        label={t`Starts`}
        tooltip={t`The first trade can fill once its trading window opens.`}
      >
        {order.startTime ? (
          new Date(order.startTime * 1000).toLocaleString(i18n.locale)
        ) : (
          <Trans>Now, once confirmed</Trans>
        )}
      </ConfirmDetailsItem>
      <ConfirmDetailsItem
        withTimelineDot
        isLast
        label={t`Ends`}
        tooltip={t`The plan ends when the final trading window closes.`}
      >
        <Trans>About {ends}</Trans>
      </ConfirmDetailsItem>
    </>
  )
}

function DcaWalletActions({ review, approval }: Pick<DcaConfirmDetailsProps, 'review' | 'approval'>): ReactNode {
  const { sellAmount } = review.order
  const isSafe = useAtomValue(isSafeWalletAtom)
  const amount = approval.amount
  const { data: allowance } = useTokenAllowance(sellAmount.currency)
  const needsApproval = allowance !== undefined && allowance < sellAmount.quotient
  const permit = !isSafe && approval.canUsePermit
  const reset = useNeedsZeroApproval(sellAmount, amount?.quotient, needsApproval && !permit)
  const action = getEoaTwapApprovalAmountLabel({
    action: permit ? 'permit' : 'approve',
    amountToApprove: amount,
    symbol: sellAmount.currency.symbol,
  })
  const summary = isSafe ? <Trans>Confirm setup in Safe</Trans> : <Trans>Confirm setup</Trans>
  const withApproval = isSafe ? (
    <Trans>{action} and confirm setup in Safe</Trans>
  ) : (
    <Trans>{action}, then confirm setup</Trans>
  )
  return useFreezeWhileConfirming(
    allowance === undefined ? (
      '—'
    ) : !needsApproval ? (
      summary
    ) : (
      <span>
        {reset && <Trans>Reset approval.</Trans>} {withApproval}
      </span>
    ),
  )
}
