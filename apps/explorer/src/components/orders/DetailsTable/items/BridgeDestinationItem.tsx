import { ReactNode } from 'react'

import { ZERO_ADDRESS } from '@cowprotocol/common-const'
import { isNativeAddress } from '@cowprotocol/common-utils'
import { areAddressesEqual, SupportedChainId } from '@cowprotocol/cow-sdk'
import { BridgeStatus, CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { Nullish } from '@cowprotocol/types'
import { Color, Media, TruncatedText } from '@cowprotocol/ui'

import { faBridge } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import BigNumber from 'bignumber.js'
import { TAB_QUERY_PARAM_KEY } from 'explorer/const'
import styled from 'styled-components/macro'

import { getBridgeDestinationFromAppData, useBridgeDestinationToken } from 'modules/bridge'

import { Order, OrderStatus } from 'api/operator'

import { AddressLink } from '../../../common/AddressLink'
import { DetailRow } from '../../../common/DetailRow'
import { RowWithCopyButton } from '../../../common/RowWithCopyButton'
import { TokenDisplay } from '../../../common/TokenDisplay'
import { TokenAmount } from '../../../token/TokenAmount'
import { RowContents, RowTitle, Wrapper as RowsWrapper } from '../../AmountsDisplay/styled'
import { StatusLabel } from '../../StatusLabel'
import { DetailsTableTooltips } from '../detailsTableTooltips'
import { LinkButton, Wrapper } from '../styled'

import type { TokenInfo } from '@uniswap/token-lists'

interface BridgeDestinationDetails {
  chainId: number
  tokenAddress: string
  amount: string | undefined
  isEstimated: boolean
  failedStatus: BridgeStatus | undefined
  recipient: string | undefined
}

interface BridgeDestinationItemProps {
  order: Order
  crossChainOrder: Nullish<CrossChainOrder>
  bridgeProvider: BridgeProvider | undefined
}

interface BridgeDestinationRowsProps {
  details: BridgeDestinationDetails
  destinationToken: TokenInfo | undefined
  bridgeProvider: BridgeProvider | undefined
}

type BridgeProvider = CrossChainOrder['provider']

interface DestinationTokenProps {
  token: TokenInfo | undefined
  tokenAddress: string
  chainId: number
  bridgeProvider: BridgeProvider | undefined
}

const FAILED_BRIDGE_STATUSES = [BridgeStatus.EXPIRED, BridgeStatus.REFUND]

export function BridgeDestinationItem({
  order,
  crossChainOrder,
  bridgeProvider,
}: BridgeDestinationItemProps): ReactNode {
  const details = order.bridgeProviderId ? getBridgeDestinationDetails(order, crossChainOrder) : undefined
  const provider = details ? bridgeProvider : undefined

  const { destinationToken, isLoading } = useBridgeDestinationToken(
    provider,
    details?.chainId ?? 0,
    details?.tokenAddress,
  )

  if (!order.bridgeProviderId) return null

  const isSwapComplete = order.status === OrderStatus.Filled || order.partiallyFilled
  const isBridgeTabReady = isSwapComplete && !!crossChainOrder?.statusResult.status

  return (
    <DetailRow
      label="Bridge destination"
      tooltipText={DetailsTableTooltips.bridgeDestination}
      isLoading={isLoading && !destinationToken}
    >
      {details ? (
        <BridgeDestinationRows details={details} destinationToken={destinationToken} bridgeProvider={provider} />
      ) : (
        <span>-</span>
      )}
      {isBridgeTabReady && (
        <ButtonWrapper>
          <LinkButton to={`/orders/${order.uid}/?${TAB_QUERY_PARAM_KEY}=bridge`}>
            <FontAwesomeIcon icon={faBridge} />
            View bridge
          </LinkButton>
        </ButtonWrapper>
      )}
    </DetailRow>
  )
}

function BridgeDestinationRows({ details, destinationToken, bridgeProvider }: BridgeDestinationRowsProps): ReactNode {
  const { chainId, tokenAddress, amount, isEstimated, failedStatus, recipient } = details
  const displayAmount = !failedStatus && destinationToken ? amount : undefined

  return (
    <DestinationRows>
      <RowTitle>{displayAmount ? 'Amount' : 'Asset'}</RowTitle>
      <RowContents>
        {displayAmount && destinationToken && (
          <span>
            {isEstimated && <EstimatedLabel>≈</EstimatedLabel>}
            <TokenAmount amount={new BigNumber(displayAmount)} token={destinationToken} noSymbol />
          </span>
        )}
        <DestinationToken
          token={destinationToken}
          tokenAddress={tokenAddress}
          chainId={chainId}
          bridgeProvider={bridgeProvider}
        />
        {displayAmount && isEstimated && <EstimatedLabel>(estimated)</EstimatedLabel>}
        {failedStatus && <StatusLabel status={failedStatus} />}
      </RowContents>
      <RowTitle>Recipient</RowTitle>
      <RowContents>
        {recipient ? (
          <RowWithCopyButton
            textToCopy={recipient}
            contentsToDisplay={
              <AddressLink address={recipient} chainId={chainId} bridgeProvider={bridgeProvider} showNetworkName />
            }
          />
        ) : (
          <AddressLink address="" chainId={chainId} bridgeProvider={bridgeProvider} showNetworkName />
        )}
      </RowContents>
    </DestinationRows>
  )
}

function DestinationToken({ token, tokenAddress, chainId, bridgeProvider }: DestinationTokenProps): ReactNode {
  if (!token) {
    return (
      <RowWithCopyButton textToCopy={tokenAddress} contentsToDisplay={<TruncatedText>{tokenAddress}</TruncatedText>} />
    )
  }

  const tokenDisplay = <TokenDisplay erc20={token} network={chainId} bridgeProvider={bridgeProvider} showAbbreviated />

  if (isNativeAddress(token.address, chainId as SupportedChainId)) return tokenDisplay

  return <RowWithCopyButton textToCopy={token.address} contentsToDisplay={tokenDisplay} />
}

function getBridgeAmount(
  crossChainOrder: Nullish<CrossChainOrder>,
  estimatedAmount: string | undefined,
): Pick<BridgeDestinationDetails, 'amount' | 'isEstimated' | 'failedStatus'> {
  const bridgeStatus = crossChainOrder?.statusResult.status
  const outputAmount = crossChainOrder?.bridgingParams.outputAmount?.toString()
  const isBridgeExecuted = bridgeStatus === BridgeStatus.EXECUTED && !!outputAmount
  const failedStatus = bridgeStatus && FAILED_BRIDGE_STATUSES.includes(bridgeStatus) ? bridgeStatus : undefined

  return {
    amount: failedStatus ? undefined : (outputAmount ?? estimatedAmount),
    isEstimated: !isBridgeExecuted,
    failedStatus,
  }
}

function getBridgeDestinationDetails(
  order: Order,
  crossChainOrder: Nullish<CrossChainOrder>,
): BridgeDestinationDetails | undefined {
  const fromAppData = getBridgeDestinationFromAppData(order.fullAppData)
  const bridgingParams = crossChainOrder?.bridgingParams

  const chainId = bridgingParams?.destinationChainId ?? fromAppData?.chainId
  const tokenAddress = bridgingParams?.outputTokenAddress || fromAppData?.tokenAddress

  if (chainId === undefined || !tokenAddress) return undefined

  return {
    chainId,
    tokenAddress,
    ...getBridgeAmount(crossChainOrder, fromAppData?.estimatedAmount),
    recipient: getSettledRecipient(bridgingParams?.recipient) ?? fromAppData?.recipient,
  }
}

function getSettledRecipient(recipient: string | undefined): string | undefined {
  const address = recipient?.trim()

  return address && !areAddressesEqual(address, ZERO_ADDRESS) ? address : undefined
}

const EstimatedLabel = styled.span`
  color: ${Color.explorer_textSecondary2};
  margin-right: 0.4rem;
  white-space: nowrap;
`

const ButtonWrapper = styled(Wrapper)`
  align-items: center;
`

const DestinationRows = styled(RowsWrapper)`
  ${Media.upToSmall()} {
    width: 100%;
  }
`
