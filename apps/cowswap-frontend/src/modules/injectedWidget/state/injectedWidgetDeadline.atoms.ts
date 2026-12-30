import { type Getter } from 'jotai'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { walletInfoAtom } from '@cowprotocol/wallet'
import { resolveFlexibleConfig, type TradeType } from '@cowprotocol/widget-lib'

import { injectedWidgetParamsAtom } from 'entities/injectedWidget'

export function getInjectedWidgetDeadline(get: Getter, tradeType: TradeType): number | undefined {
  if (!isInjectedWidget()) return undefined
  const { forcedOrderDeadline } = get(injectedWidgetParamsAtom).params
  if (!forcedOrderDeadline) return undefined
  return resolveFlexibleConfig(forcedOrderDeadline, get(walletInfoAtom).chainId, tradeType)
}
