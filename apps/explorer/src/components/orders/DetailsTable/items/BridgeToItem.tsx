import { ReactNode } from 'react'

import { isNativeAddress } from '@cowprotocol/common-utils'
import { ChainInfo, SupportedChainId } from '@cowprotocol/cow-sdk'
import { BridgeStatus, CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { Nullish } from '@cowprotocol/types'
import { Color, NetworkLogo, TruncatedText } from '@cowprotocol/ui'

import { faBridge } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import BigNumber from 'bignumber.js'
import { TAB_QUERY_PARAM_KEY } from 'explorer/const'
import styled from 'styled-components/macro'

import { getBridgeDestinationFromAppData, useBridgeDestinationToken, useBridgeProviderNetworks } from 'modules/bridge'

import { Order, ORDER_FINAL_FAILED_STATUSES } from 'api/operator'

import { DetailRow } from '../../../common/DetailRow'
import { RowWithCopyButton } from '../../../common/RowWithCopyButton'
import { TokenDisplay } from '../../../common/TokenDisplay'
import { getNetworkSuffix } from '../../../common/TokenDisplay/utils'
import { TokenAmount } from '../../../token/TokenAmount'
import { DetailsTableTooltips } from '../detailsTableTooltips'
import { LinkButton, Wrapper } from '../styled'

import type { TokenInfo } from '@uniswap/token-lists'

type BridgeProvider = CrossChainOrder['provider']

interface BridgeToDestinationProps {
  details: BridgeToDetails
  destinationToken: TokenInfo | undefined
  bridgeProvider: BridgeProvider | undefined
  networks: Record<number, ChainInfo> | undefined
}

interface BridgeToDetails {
  chainId: number
  tokenAddress: string
  amount: string | undefined
  isEstimated: boolean
}

interface BridgeToItemProps {
  order: Order
  crossChainOrder: Nullish<CrossChainOrder>
  bridgeProvider: BridgeProvider | undefined
}

interface DestinationTokenProps {
  token: TokenInfo | undefined
  tokenAddress: string
  chainId: number
  bridgeProvider: BridgeProvider | undefined
}

export function BridgeToItem({ order, crossChainOrder, bridgeProvider }: BridgeToItemProps): ReactNode {
  const details = order.bridgeProviderId ? getBridgeToDetails(order, crossChainOrder) : undefined
  const provider = details ? bridgeProvider : undefined

  const { destinationToken, isLoading } = useBridgeDestinationToken(
    provider,
    details?.chainId ?? 0,
    details?.tokenAddress,
  )
  const { data: networks } = useBridgeProviderNetworks(provider)

  if (!order.bridgeProviderId) return null

  const isBridgeTabAvailable = !ORDER_FINAL_FAILED_STATUSES.includes(order.status)

  return (
    <DetailRow label="Bridge To" tooltipText={DetailsTableTooltips.bridgeTo} isLoading={isLoading && !destinationToken}>
      {details ? (
        <BridgeToDestination
          details={details}
          destinationToken={destinationToken}
          bridgeProvider={provider}
          networks={networks}
        />
      ) : (
        <span>-</span>
      )}
      {isBridgeTabAvailable && (
        <Wrapper>
          <LinkButton to={`/orders/${order.uid}/?${TAB_QUERY_PARAM_KEY}=bridge`}>
            <FontAwesomeIcon icon={faBridge} />
            Bridge
          </LinkButton>
        </Wrapper>
      )}
    </DetailRow>
  )
}

function BridgeToDestination({
  details,
  destinationToken,
  bridgeProvider,
  networks,
}: BridgeToDestinationProps): ReactNode {
  const { chainId, tokenAddress, amount, isEstimated } = details
  const network = networks?.[chainId]
  const chainName = getNetworkSuffix(chainId) || network?.label
  const showAmount = !!destinationToken && !!amount

  return (
    <BridgeToContent>
      <AmountAndToken>
        {destinationToken && amount && (
          <span>
            {isEstimated && <EstimatedLabel>≈</EstimatedLabel>}
            <TokenAmount amount={new BigNumber(amount)} token={destinationToken} noSymbol />
          </span>
        )}
        <DestinationToken
          token={destinationToken}
          tokenAddress={tokenAddress}
          chainId={chainId}
          bridgeProvider={bridgeProvider}
        />
      </AmountAndToken>
      {chainName && (
        <ChainDisplay>
          <span>on</span>
          <NetworkLogo chainId={chainId as SupportedChainId} size={16} logoUrl={network?.logo.dark} />
          <span>{chainName}</span>
        </ChainDisplay>
      )}
      {isEstimated && showAmount && <EstimatedLabel>(estimated)</EstimatedLabel>}
    </BridgeToContent>
  )
}

function DestinationToken({ token, tokenAddress, chainId, bridgeProvider }: DestinationTokenProps): ReactNode {
  if (!token) {
    return (
      <RowWithCopyButton textToCopy={tokenAddress} contentsToDisplay={<TruncatedText>{tokenAddress}</TruncatedText>} />
    )
  }

  const tokenDisplay = <TokenDisplay erc20={token} network={chainId} bridgeProvider={bridgeProvider} />

  if (isNativeAddress(token.address, chainId as SupportedChainId)) return tokenDisplay

  return <RowWithCopyButton textToCopy={token.address} contentsToDisplay={tokenDisplay} />
}

function getBridgeToDetails(order: Order, crossChainOrder: Nullish<CrossChainOrder>): BridgeToDetails | undefined {
  const fromAppData = getBridgeDestinationFromAppData(order.fullAppData)
  const bridgingParams = crossChainOrder?.bridgingParams

  const chainId = bridgingParams?.destinationChainId ?? fromAppData?.chainId
  const tokenAddress = bridgingParams?.outputTokenAddress || fromAppData?.tokenAddress

  if (chainId === undefined || !tokenAddress) return undefined

  const bridgeStatus = crossChainOrder?.statusResult.status
  const outputAmount = bridgingParams?.outputAmount?.toString()
  const isBridgeExecuted = bridgeStatus === BridgeStatus.EXECUTED && !!outputAmount
  const isBridgeFailed = bridgeStatus === BridgeStatus.EXPIRED || bridgeStatus === BridgeStatus.REFUND

  return {
    chainId,
    tokenAddress,
    amount: isBridgeFailed ? undefined : (outputAmount ?? fromAppData?.estimatedAmount),
    isEstimated: !isBridgeExecuted,
  }
}

const AmountAndToken = styled.span`
  display: inline-flex;
  align-items: center;
`

const BridgeToContent = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
`

const ChainDisplay = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`

const EstimatedLabel = styled.span`
  color: ${Color.explorer_textSecondary2};
  margin-right: 0.4rem;
`
