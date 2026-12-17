import { useEffect } from 'react'

import { IS_SOLANA_WALLET_ENABLED } from '../constants'
import { connectWidgetSolanaWallet } from '../solana/connectWidgetSolanaWallet'
import { deactivateWidgetSolanaWallet, registerWidgetSolanaWallet } from '../solana/registerWidgetSolanaWallet'

interface WidgetSolanaDappModeUpdaterProps {
  standaloneMode: boolean | undefined
}

/**
 * Lends the host dapp's Solana wallet to the widget. `IS_SOLANA_WALLET_ENABLED` comes from the
 * iframe URL, which widget-lib only writes in dapp mode when a `solanaProvider` was passed, so the
 * two together mean a host wallet is waiting. Standalone never registers it — there the user picks
 * their own and the host has no business signing for them.
 */
export function WidgetSolanaDappModeUpdater({ standaloneMode }: WidgetSolanaDappModeUpdaterProps): null {
  useEffect(() => {
    if (!IS_SOLANA_WALLET_ENABLED || standaloneMode !== false) return undefined

    registerWidgetSolanaWallet()

    const stopWaitingForConnector = connectWidgetSolanaWallet()

    return () => {
      stopWaitingForConnector()
      deactivateWidgetSolanaWallet()
    }
  }, [standaloneMode])

  return null
}
