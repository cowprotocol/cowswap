import { useAtomValue } from 'jotai'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { isEoaAtom, isSafeAppAtom, useWalletInfo } from '@cowprotocol/wallet'

import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'
import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'
import { isTwapSupportedChain } from 'common/utils/isTwapSupportedChain'

export function useCanShowTwapPromotion(): boolean {
  const { account, chainId } = useWalletInfo()
  const { isTwapEoaEnabled } = useFeatureFlags()
  const { enabledTradeTypes } = useInjectedWidgetParams()
  const isEoa = useAtomValue(isEoaAtom)
  const isSafeApp = useAtomValue(isSafeAppAtom)
  const unsupportedNetwork = useIsProviderNetworkUnsupported()
  const deprecatedNetwork = useIsProviderNetworkDeprecated()

  return (
    !!account &&
    !!isTwapEoaEnabled &&
    isSafeApp === false &&
    isEoa === true &&
    isTwapSupportedChain(chainId) &&
    !unsupportedNetwork &&
    !deprecatedNetwork &&
    (!enabledTradeTypes?.length || enabledTradeTypes.some((type) => type === 'advanced'))
  )
}
