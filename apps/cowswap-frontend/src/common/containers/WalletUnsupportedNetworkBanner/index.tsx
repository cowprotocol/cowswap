import { ReactElement } from 'react'

import { useIsRestoringConnection } from '@cowprotocol/wallet'

import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'
import { UnsupportedNetworkBanner } from 'common/pure/UnsupportedNetworkBanner'
import { UnsupportedNetworksText } from 'common/pure/UnsupportedNetworksText'
export function WalletUnsupportedNetworkBanner(): ReactElement {
  const isChainIdUnsupported = useIsProviderNetworkUnsupported()
  const { lockChainId } = useInjectedWidgetParams()
  const isRestoringConnection = useIsRestoringConnection()

  return (
    <>
      {isChainIdUnsupported && !lockChainId && !isRestoringConnection && (
        <UnsupportedNetworkBanner>
          <UnsupportedNetworksText />
        </UnsupportedNetworkBanner>
      )}
    </>
  )
}
