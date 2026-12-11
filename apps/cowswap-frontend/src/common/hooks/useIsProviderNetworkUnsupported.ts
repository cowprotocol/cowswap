import { useConnection } from 'wagmi'

import { useAvailableChains } from '@cowprotocol/common-hooks'

import { useInjectedWidgetParams } from 'entities/injectedWidget'

/**
 * Returns true when the connected wallet is on a chain not supported by the app, or, with the widget's `lockChainId`,
 * on another chain than the widget's `chainId`.
 * Reads the raw provider chain via useConnection() instead of useWalletInfo(),
 * because useWalletInfo() masks unsupported chains with a URL fallback.
 */
export function useIsProviderNetworkUnsupported(): boolean {
  const { chainId, isConnected } = useConnection()
  const availableChains = useAvailableChains()
  const { lockChainId, chainId: widgetChainId } = useInjectedWidgetParams()

  if (!isConnected || !chainId) return false

  if (lockChainId && widgetChainId && chainId !== widgetChainId) return true

  return !availableChains.includes(chainId)
}
