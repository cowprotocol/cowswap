import { ReactNode } from 'react'

import { isNativeAddress } from '@cowprotocol/common-utils'
import { getAddressKey, SupportedChainId } from '@cowprotocol/cow-sdk'
import type { CrossChainOrder } from '@cowprotocol/sdk-bridging'

import { TokenErc20 } from '@gnosis.pm/dex-js'
import { BlockExplorerLink } from 'components/common/BlockExplorerLink'
import { Network } from 'types'
import { getImageAddress, isNativeToken } from 'utils'

import { useBridgeProviderBuyTokens, useBridgeProviderNetworks } from 'modules/bridge'

import { NativeWrapper, StyledImg, Wrapper } from './styled'
import { getNetworkSuffix, getTokenLabelBaseNode } from './utils'

export type TokenDisplayProps = {
  erc20: TokenErc20 & { chainId?: Network | SupportedChainId; logoUrl?: string; logoURI?: string }
  network: number
  showAbbreviated?: boolean
  showNetworkName?: boolean
  bridgeProvider?: CrossChainOrder['provider']
}

export function TokenDisplay(props: Readonly<TokenDisplayProps>): ReactNode {
  const { erc20, network, showAbbreviated, bridgeProvider, showNetworkName = false } = props

  const tokenLabelBaseNode = getTokenLabelBaseNode(erc20, showAbbreviated)

  const { data: tokens } = useBridgeProviderBuyTokens(bridgeProvider, network)
  const { data: networks } = useBridgeProviderNetworks(bridgeProvider)

  const tokenInfo = tokens?.[getAddressKey(erc20.address)]
  const tokenLogo = erc20?.logoUrl || erc20?.logoURI || tokenInfo?.logoURI

  const bridgeNetwork = networks?.[network]
  const bridgeBlockExplorer = bridgeNetwork?.blockExplorer

  const effectiveChainId = erc20.chainId ?? network
  const networkNameSuffix = showNetworkName ? getNetworkSuffix(effectiveChainId) || bridgeNetwork?.label : undefined
  const imageAddress = getImageAddress(erc20.address, network)
  const isNative = isNativeToken(erc20.address) || isNativeAddress(erc20.address, effectiveChainId as SupportedChainId)

  const nativeTokenDisplay = (
    <NativeWrapper>
      {tokenLabelBaseNode}
      {networkNameSuffix && <span> {networkNameSuffix}</span>}
    </NativeWrapper>
  )

  return (
    <Wrapper $wrap={showNetworkName}>
      <StyledImg address={imageAddress} network={network} tokenLogo={tokenLogo} />
      {isNative ? (
        nativeTokenDisplay
      ) : (
        <>
          <BlockExplorerLink
            identifier={erc20.address}
            type="token"
            label={tokenLabelBaseNode}
            networkId={effectiveChainId}
            explorerUrl={bridgeBlockExplorer?.url}
            explorerTitle={bridgeBlockExplorer?.name}
          />
          {networkNameSuffix && <span>{networkNameSuffix}</span>}
        </>
      )}
    </Wrapper>
  )
}
