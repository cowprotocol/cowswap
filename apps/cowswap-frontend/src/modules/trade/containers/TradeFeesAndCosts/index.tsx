import { ReactNode } from 'react'

import { useUsdAmount } from 'modules/usdAmount'
import { useVolumeFeeTooltip } from 'modules/volumeFee'

import { useDisplayedProtocolFee } from '../../hooks/useRememberedProtocolFeeBps'
import { AccountRentRow } from '../../pure/AccountRentRow'
import { NetworkCostsRow } from '../../pure/NetworkCostsRow'
import { TradeFees } from '../../pure/TradeFees'
import { ReceiveAmountInfo } from '../../types'
import { getOrderTypeReceiveAmounts } from '../../utils/getOrderTypeReceiveAmounts'

interface TradeFeesAndCostsProps {
  receiveAmountInfo: ReceiveAmountInfo | null
  networkCosts?: ReactNode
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

  const partnerFeeUsd = useUsdAmount(partnerFeeAmount).value
  const protocolFeeUsd = useUsdAmount(protocolFeeAmount).value
  const networkFeeAmountUsd = useUsdAmount(networkFeeAmount).value
  const accountRentFeeUsd = useUsdAmount(accountRentFee).value

  const volumeFeeTooltip = useVolumeFeeTooltip()

  const hasNetworkCosts = networkFeeAmount?.greaterThan(0)
  const hasAccountRent = accountRentFee?.greaterThan(0)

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

      {props.networkCosts ??
        (hasNetworkCosts && networkFeeAmount && (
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
