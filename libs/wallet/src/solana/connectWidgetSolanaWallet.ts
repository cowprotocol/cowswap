import { logWallet, normalizeError } from '@cowprotocol/common-utils'

import { ConstantsUtil } from '@reown/appkit-common'
import { ChainController, ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import { WIDGET_SOLANA_WALLET_NAME } from './WidgetSolanaStandardWallet'

let settled: Promise<void> = Promise.resolve()

/**
 * Connects the widget to the host dapp's Solana wallet.
 *
 * Dapp mode hides the widget's own connect button, so nothing would ever pick this connector —
 * the EVM side solves that the same way, with `connectWalletById(COW_WIDGET_CONNECTOR_ID)`.
 *
 * The connector only exists once Reown's `watchStandard()` has seen the registration, which is a
 * tick or two after `registerWidgetSolanaWallet()`, so a missing connector means "not yet" and we
 * wait for the next connector-list change.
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
        // `chain` belongs inside the options, not only in the argument beside them: AppKit picks
        // the adapter with `params.chain || activeChain`, and that argument merely sets the active
        // namespace afterwards. Without it a connect made while the host sits on an EVM chain —
        // where it sits whenever the widget has been to one — is handed to the wagmi adapter,
        // which has never heard of this connector and says so.
        chain: ConstantsUtil.CHAIN.SOLANA,
        // And `caipNetwork` with it, because naming a chain AppKit is not on makes it switch the
        // network to match. The widget may well be showing an EVM pair, and connecting the wallet
        // it will need later must not move it off that pair. Taken from AppKit rather than from our
        // own network constant: this has to be the object it already holds for the namespace, which
        // is what it would have fallen back to anyway.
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
 * Resolves once the host has answered the widget's Solana connection attempt — connected, refused
 * or failed.
 *
 * Making Solana the active network is not a chain switch the way an EVM one is: there is no
 * `wallet_switchEthereumChain` counterpart, and connecting the host's wallet *is* the activation.
 * That connection already crosses the iframe transport as a request/response
 * (`SolanaProviderMethod.CONNECT`), including its own timeout — this just lets the switch wait for
 * the answer instead of moving the widget while the host is still asking the user.
 */
export function whenWidgetSolanaWalletSettled(): Promise<void> {
  return settled
}
