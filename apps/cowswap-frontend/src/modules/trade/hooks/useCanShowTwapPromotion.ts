import { useAtomValue } from 'jotai'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { isEoaAtom, isSafeAppAtom, useWalletDetails, useWalletInfo } from '@cowprotocol/wallet'
import { TradeType } from '@cowprotocol/widget-lib'

import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'
import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'
import { isTwapSupportedChain } from 'common/utils/isTwapSupportedChain'

export function useCanShowTwapPromotion(): boolean {
  const { account, chainId } = useWalletInfo()
  const { isSupportedWallet } = useWalletDetails()
  const { isTwapEoaEnabled } = useFeatureFlags()
  const { disableFeatureTips, enabledTradeTypes } = useInjectedWidgetParams()
  const isEoa = useAtomValue(isEoaAtom)
  const isSafeApp = useAtomValue(isSafeAppAtom)
  const unsupportedNetwork = useIsProviderNetworkUnsupported()
  const deprecatedNetwork = useIsProviderNetworkDeprecated()

  return (
    !!account &&
    isSupportedWallet &&
    !!isTwapEoaEnabled &&
    isSafeApp === false &&
    isEoa === true &&
    isTwapSupportedChain(chainId) &&
    !unsupportedNetwork &&
    !deprecatedNetwork &&
    !disableFeatureTips &&
    widgetAllowsTwap(enabledTradeTypes)
  )
}

function widgetAllowsTwap(enabledTradeTypes?: TradeType[]): boolean {
  return !enabledTradeTypes?.length || enabledTradeTypes.includes(TradeType.ADVANCED)
}
