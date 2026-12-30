import { WidgetSolanaProvider } from '@cowprotocol/iframe-transport'

import { registerWallet } from '@wallet-standard/wallet'

import { WidgetSolanaStandardWallet } from './WidgetSolanaStandardWallet'

let widgetSolanaWallet: WidgetSolanaStandardWallet | null = null

/** Leaves the registration in place — Wallet Standard offers no way to take it back — and empties it. */
export function deactivateWidgetSolanaWallet(): void {
  widgetSolanaWallet?.deactivate()
}

/**
 * Publishes the host dapp's Solana wallet into the widget's Wallet Standard registry.
 *
 * Deliberately called long after `createAppKit` built its adapters: whether the host owns the
 * wallet is only known once the widget params arrive. Reown keeps listening for registrations, so
 * the connector still appears — one connector-list change later, which is why
 * {@link connectWidgetSolanaWallet} waits for it rather than expecting it immediately.
 */
export function registerWidgetSolanaWallet(): WidgetSolanaStandardWallet {
  if (widgetSolanaWallet) {
    // Registered once per page, so returning to dapp mode reuses the instance a previous round
    // left inert rather than publishing a second wallet under the same name.
    widgetSolanaWallet.activate()

    return widgetSolanaWallet
  }

  widgetSolanaWallet = new WidgetSolanaStandardWallet(new WidgetSolanaProvider())
  registerWallet(widgetSolanaWallet)

  return widgetSolanaWallet
}
