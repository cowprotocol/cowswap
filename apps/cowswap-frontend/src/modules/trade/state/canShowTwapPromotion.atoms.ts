import { atom } from 'jotai'

import { isEoaAtom, isSafeAppAtom, walletDetailsAtom, walletInfoAtom } from '@cowprotocol/wallet'
import { TradeType } from '@cowprotocol/widget-lib'

import { isProviderNetworkDeprecatedAtom } from 'entities/common/isProviderNetworkDeprecated.atom'
import { isProviderNetworkUnsupportedAtom } from 'entities/common/isProviderNetworkUnsupported.atom'
import { injectedWidgetParamsAtom } from 'entities/injectedWidget'

import { featureFlagsAtom } from 'common/state/featureFlagsState'
import { isTwapSupportedChain } from 'common/utils/isTwapSupportedChain'

export const canShowTwapPromotionAtom = atom((get): boolean => {
  const { account, chainId } = get(walletInfoAtom)
  const { isSupportedWallet } = get(walletDetailsAtom)
  const { isTwapEoaEnabled } = get(featureFlagsAtom)
  const { disableFeatureTips, enabledTradeTypes } = get(injectedWidgetParamsAtom).params

  return (
    !!account &&
    isSupportedWallet &&
    !!isTwapEoaEnabled &&
    get(isSafeAppAtom) === false &&
    get(isEoaAtom) === true &&
    isTwapSupportedChain(chainId) &&
    get(isProviderNetworkUnsupportedAtom) === false &&
    !get(isProviderNetworkDeprecatedAtom) &&
    !disableFeatureTips &&
    widgetAllowsTwap(enabledTradeTypes)
  )
})

function widgetAllowsTwap(enabledTradeTypes?: TradeType[]): boolean {
  return !enabledTradeTypes?.length || enabledTradeTypes.includes(TradeType.ADVANCED)
}
