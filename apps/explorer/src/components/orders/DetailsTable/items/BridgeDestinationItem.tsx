import { ReactNode } from 'react'

import { isNativeAddress } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { Nullish } from '@cowprotocol/types'
import { Color, Media, TruncatedText } from '@cowprotocol/ui'

import { faBridge } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import BigNumber from 'bignumber.js'
import { TAB_QUERY_PARAM_KEY } from 'explorer/const'
import styled from 'styled-components/macro'

import {
  BridgeDestinationDetails,
  getBridgeDestinationDetails,
  isBridgeTabReady,
  useBridgeDestinationToken,
} from 'modules/bridge'

import { Order } from 'api/operator'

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
      {isBridgeTabReady(order, crossChainOrder) && (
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
