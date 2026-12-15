import { ReactNode, useEffect, useState } from 'react'

import { Percent } from '@cowprotocol/currency'
import { Collapsible } from '@cowprotocol/ui'
import { useWalletDetails } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { Nullish } from 'types'

import { AffiliateTraderRewardsRow, useIsRewardsRowEnabled } from 'modules/affiliate'
import { DividerHorizontal, ReceiveAmountInfo, TradeBasicConfirmDetails } from 'modules/trade'

import { NetworkCostsSuffix } from 'common/pure/NetworkCostsSuffix'
import { RateInfoParams } from 'common/pure/RateInfo'

import { TwapConfirmDetails } from './TwapConfirmDetails'
import * as styledEl from './TwapTradeConfirmationDetails.styled'

const getConfirmModalConfig = (): {
  priceLabel: string
  slippageLabel: string
  slippageTooltip: ReactNode
  limitPriceLabel: string
  limitPriceTooltip: ReactNode
  minReceivedLabel: string
  minReceivedTooltip: string
} => ({
  priceLabel: t`Quoted price`,
  slippageLabel: t`Worst acceptable price`,
  slippageTooltip: (
    <Trans>Each part trades at this price or better. If that price can't be met, the part is skipped.</Trans>
  ),
  limitPriceLabel: t`Limit price (incl. fees)`,
  limitPriceTooltip: (
    <Trans>
      If CoW Swap cannot get this price or better (taking into account fees), your TWAP will not execute. CoW Swap will{' '}
      <strong>always</strong> improve on this price if possible.
    </Trans>
  ),
  minReceivedLabel: t`Minimum receive`,
  minReceivedTooltip: t`This is the minimum amount that you will receive across your entire TWAP order, assuming all parts of the order execute.`,
})

export interface TwapTradeConfirmationDetailsProps {
  rateInfoParams: RateInfoParams
  receiveAmountInfo: ReceiveAmountInfo
  slippage: Percent
  recipient: Nullish<string>
  recipientAddress: Nullish<string>
  account: Nullish<string>
  startTime: number | undefined
  numOfParts: number
  partDuration: number | undefined
  totalDuration: number | undefined
  isCollapsible?: boolean
  className?: string
}

export function TwapDetailsPanel({
  children,
  className,
  isCollapsible,
}: {
  children: ReactNode
  className?: string
  isCollapsible: boolean
}): ReactNode {
  const [isExpanded, setIsExpanded] = useState(!isCollapsible)

  useEffect(() => {
    setIsExpanded(!isCollapsible)
  }, [isCollapsible])

  return (
    <styledEl.Root className={className}>
      <Collapsible.Root
        disabled={!isCollapsible}
        open={!isCollapsible || isExpanded}
        onOpenChange={(open) => {
          if (!isCollapsible) return
          setIsExpanded(open)
        }}
        $isCollapsible={isCollapsible}
      >
        <styledEl.TriggerSlot $isVisible={isCollapsible} aria-hidden={!isCollapsible}>
          <Collapsible.Trigger>
            <Trans>Order details</Trans>
            <Collapsible.Chevron aria-hidden />
          </Collapsible.Trigger>
        </styledEl.TriggerSlot>
        <Collapsible.Panel keepMounted>
          <styledEl.Body $withTopPadding={isCollapsible}>{children}</styledEl.Body>
        </Collapsible.Panel>
      </Collapsible.Root>
    </styledEl.Root>
  )
}

export function TwapTradeConfirmationDetails({
  rateInfoParams,
  receiveAmountInfo,
  slippage,
  recipient,
  recipientAddress,
  account,
  startTime,
  numOfParts,
  partDuration,
  totalDuration,
  isCollapsible = false,
  className,
}: TwapTradeConfirmationDetailsProps): ReactNode {
  const confirmModalConfig = getConfirmModalConfig()
  const { allowsOffchainSigning } = useWalletDetails()
  const isRewardsRowEnabled = useIsRewardsRowEnabled()
  return (
    <TwapDetailsPanel className={className} isCollapsible={isCollapsible}>
      <TradeBasicConfirmDetails
        rateInfoParams={rateInfoParams}
        receiveAmountInfo={receiveAmountInfo}
        slippage={slippage}
        showSlippagePrice
        recipient={recipient}
        recipientAddress={recipientAddress}
        account={account}
        labelsAndTooltips={{
          ...confirmModalConfig,
          networkCostsSuffix: <NetworkCostsSuffix />,
          networkCostsTooltipSuffix: (
            <p>
              {allowsOffchainSigning ? (
                <Trans>
                  TWAP orders are placed on-chain, so you will pay a separate gas cost for the order placement
                  transaction.
                </Trans>
              ) : (
                <Trans>
                  Because you are using a smart contract wallet, you will pay a separate gas cost for signing the order
                  placement on-chain.
                </Trans>
              )}
            </p>
          ),
        }}
      />
      {isRewardsRowEnabled && <AffiliateTraderRewardsRow />}
      <DividerHorizontal />
      <TwapConfirmDetails
        startTime={startTime}
        numOfParts={numOfParts}
        partDuration={partDuration}
        totalDuration={totalDuration}
      />
    </TwapDetailsPanel>
  )
}
