import { useAtomValue } from 'jotai'
import { ReactNode } from 'react'

import { useUsdAmount } from 'modules/usdAmount'
import { useVolumeFeeTooltip } from 'modules/volumeFee'

import { useIsProtocolFeeQuoteRefreshing } from '../../hooks/useIsProtocolFeeQuoteRefreshing'
import { useDisplayedProtocolFee } from '../../hooks/useRememberedProtocolFeeBps'
import { AccountRentRow } from '../../pure/AccountRentRow'
import { NetworkCostsRow } from '../../pure/NetworkCostsRow'
import { TradeFees } from '../../pure/TradeFees'
import { waitAndSaveProtocolFeeAtom } from '../../state/waitAndSaveProtocolFeeQueryAtom'
import { ReceiveAmountInfo } from '../../types'
import { getOrderTypeReceiveAmounts } from '../../utils/getOrderTypeReceiveAmounts'

interface TradeFeesAndCostsProps {
  receiveAmountInfo: ReceiveAmountInfo | null
  networkCostsRow?: ReactNode
  networkCostsSuffix?: ReactNode
  networkCostsTooltipSuffix?: ReactNode
  withTimelineDot?: boolean
  trackProtocolFee?: boolean
  protocolFeeWaived?: boolean
  /** Overrides the fee row's default `confirmOrderAmount` test hook. */
  feeTestId?: string
  /** Overrides the network-costs row's default `confirmOrderAmount` test hook. */
  networkCostsTestId?: string
}

// eslint-disable-next-line complexity
export function TradeFeesAndCosts(props: TradeFeesAndCostsProps): ReactNode {
  const {
    receiveAmountInfo,
    networkCostsSuffix,
    networkCostsTooltipSuffix,
    withTimelineDot = true,
    trackProtocolFee = false,
    protocolFeeWaived = false,
    feeTestId,
    networkCostsTestId,
  } = props

  const networkFeeAmount = receiveAmountInfo && getOrderTypeReceiveAmounts(receiveAmountInfo).networkFeeAmount
  const partnerFee = receiveAmountInfo && receiveAmountInfo.costs.partnerFee
  const partnerFeeAmount = partnerFee?.amount
  const partnerFeeBps = partnerFee?.bps
  const { amount: protocolFeeAmount, bps: protocolFeeBps } = useDisplayedProtocolFee(
    receiveAmountInfo,
    trackProtocolFee,
    protocolFeeWaived,
  )
  const accountRentFee = receiveAmountInfo?.costs.accountRentFee
  const isQuoteRefreshing = useIsProtocolFeeQuoteRefreshing(trackProtocolFee, protocolFeeWaived)
  const { isFetching: isProtocolFeeFetching } = useAtomValue(waitAndSaveProtocolFeeAtom)

  const partnerFeeUsd = useUsdAmount(partnerFeeAmount).value
  const protocolFeeUsd = useUsdAmount(protocolFeeAmount).value
  const networkFeeAmountUsd = useUsdAmount(networkFeeAmount).value
  const accountRentFeeUsd = useUsdAmount(accountRentFee).value

  const volumeFeeTooltip = useVolumeFeeTooltip()

  const hasNetworkCosts = networkFeeAmount?.greaterThan(0)
  const hasAccountRent = accountRentFee?.greaterThan(0)
  const hasPositiveDisplayedFee =
    !!protocolFeeAmount && !!protocolFeeBps && protocolFeeBps > 0 && !protocolFeeAmount.equalTo(0)
  const isWaivedFeeLoading =
    protocolFeeWaived && !hasPositiveDisplayedFee && (isQuoteRefreshing || isProtocolFeeFetching)

  return (
    <>
      <TradeFees
        partnerFeeAmount={partnerFeeAmount}
        partnerFeeUsd={partnerFeeUsd}
        partnerFeeBps={partnerFeeBps}
        protocolFeeAmount={protocolFeeAmount}
        protocolFeeUsd={protocolFeeUsd}
        protocolFeeBps={protocolFeeBps}
        protocolFeeWaived={protocolFeeWaived}
        volumeFeeTooltip={volumeFeeTooltip}
        withTimelineDot={withTimelineDot}
        loading={isWaivedFeeLoading}
        isLast={!hasNetworkCosts && !hasAccountRent}
        testId={feeTestId}
      />

      {hasAccountRent && accountRentFee && (
        <AccountRentRow
          rentAmount={accountRentFee}
          rentAmountUsd={accountRentFeeUsd}
          buyTokenSymbol={receiveAmountInfo?.beforeAllFees.buyAmount.currency.symbol}
          withTimelineDot={withTimelineDot}
          isLast={!hasNetworkCosts}
        />
      )}

      {hasNetworkCosts &&
        networkFeeAmount &&
        (props.networkCostsRow ?? (
          <NetworkCostsRow
            networkFeeAmount={networkFeeAmount}
            networkFeeAmountUsd={networkFeeAmountUsd}
            withTimelineDot={withTimelineDot}
            amountSuffix={networkCostsSuffix}
            tooltipSuffix={networkCostsTooltipSuffix}
            isLast
            testId={networkCostsTestId}
          />
        ))}
    </>
  )
}
