import { logWallet, normalizeError } from '@cowprotocol/common-utils'

import { ConstantsUtil } from '@reown/appkit-common'
import { ChainController, ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import { WIDGET_SOLANA_WALLET_NAME } from './WidgetSolanaStandardWallet'

let settled: Promise<void> = Promise.resolve()

/**
 * Connects the widget to the host dapp's Solana wallet. Dapp mode hides the widget's own connect
 * button, so nothing would ever pick this connector — the EVM side does the same.
 *
 * The connector appears a tick or two after `registerWidgetSolanaWallet()`, once Reown's
 * `watchStandard()` has seen it, so a missing one means "not yet".
 *
 * @returns A cleanup that stops waiting for the connector to appear.
 */
export function connectWidgetSolanaWallet(): () => void {
  let unsubscribe: (() => void) | null = null
  let stopped = false
  let onSettled: () => void = () => void 0

  settled = new Promise<void>((resolve) => {
    onSettled = resolve
  })

  const stop = (): void => {
    stopped = true
    unsubscribe?.()
    unsubscribe = null
    // Nothing will connect now, so release anything waiting on this attempt rather than let it
    // wait out the provider's own request timeout.
    onSettled()
  }

  const tryConnect = (): boolean => {
    const connector = ConnectorController.getConnectorsByNamespace(ConstantsUtil.CHAIN.SOLANA).find(
      (candidate) => candidate.name === WIDGET_SOLANA_WALLET_NAME,
    )

    if (!connector) return false

    ConnectionController.connectExternal(
      {
        id: connector.id,
        type: connector.type,
        provider: connector.provider,
        // AppKit picks the adapter with `params.chain || activeChain`; the argument beside the
        // options only sets the active namespace afterwards. Without this the wagmi adapter gets it.
        chain: ConstantsUtil.CHAIN.SOLANA,
        // Naming a chain AppKit is not on makes it switch the network to match, which would move
        // the widget off the pair it is showing. From AppKit, so it is the object it already holds.
        caipNetwork: ChainController.getNetworkData(ConstantsUtil.CHAIN.SOLANA)?.caipNetwork,
      },
      ConstantsUtil.CHAIN.SOLANA,
      // Leave the active chain alone: the widget may well be showing an EVM pair.
      false,
    )
      .catch((err: unknown) => {
        logWallet.error(new Error('Failed to connect the host Solana wallet', { cause: normalizeError(err) }))
      })
      .finally(onSettled)

    return true
  }

  if (tryConnect()) {
    unsubscribe = null
    return () => void 0
  }

  unsubscribe = ConnectorController.subscribe(() => {
    if (stopped) return

    if (tryConnect()) {
      stopped = true
      unsubscribe?.()
      unsubscribe = null
    }
  })

  return stop
}

/**
 * Resolves once the host has answered — connected, refused or failed. Solana has no
 * `wallet_switchEthereumChain` counterpart: connecting the host's wallet *is* the activation, so
 * the switch waits on it rather than moving the widget while the user is still being asked.
 */
export function whenWidgetSolanaWalletSettled(): Promise<void> {
  return settled
}
