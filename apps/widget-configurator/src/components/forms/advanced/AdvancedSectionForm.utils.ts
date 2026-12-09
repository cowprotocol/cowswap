import { isHttpsUrl } from '@cowprotocol/common-const'
import type { SupportedChainId } from '@cowprotocol/cow-sdk'
import type { CowSwapWidgetParams } from '@cowprotocol/widget-lib'

import type { WidgetMode } from '../../../configurator.types'

export function getRpcUrlsParam(
  widgetMode: WidgetMode,
  rpcUrlsText: Partial<Record<SupportedChainId, string>>,
): CowSwapWidgetParams['rpcUrls'] {
  if (widgetMode !== 'dapp') return undefined

  const entries = Object.entries(rpcUrlsText)
    .map(([chainId, url]) => [chainId, (url ?? '').trim()])
    .filter(([, url]) => isHttpsUrl(url))

  return entries.length ? (Object.fromEntries(entries) as CowSwapWidgetParams['rpcUrls']) : undefined
}
